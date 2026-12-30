<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_login_and_logout(): void
    {
        $this->postJson('/api/register', ['name' => 'Kim', 'email' => 'Kim@Example.com', 'password' => 'geheim123'])
            ->assertCreated()->assertJsonPath('user.email', 'kim@example.com');

        $token = $this->postJson('/api/login', ['email' => 'KIM@example.com', 'password' => 'geheim123'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/user')->assertOk()->assertJsonPath('name', 'Kim');
        $this->withToken($token)->postJson('/api/logout')->assertNoContent();
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/user')->assertUnauthorized();
    }

    public function test_duplicate_email_and_wrong_password_are_rejected_in_dutch(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/register', ['name' => 'X', 'email' => $user->email, 'password' => 'geheim123'])
            ->assertJsonValidationErrors(['email' => 'Er bestaat al een account']);
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'fout'])
            ->assertJsonValidationErrors(['email' => 'klopt niet']);
    }

    public function test_login_is_rate_limited_per_account(): void
    {
        foreach (range(1, 6) as $_) {
            $this->postJson('/api/login', ['email' => 'a@example.com', 'password' => 'x'])->assertUnprocessable();
        }

        $this->postJson('/api/login', ['email' => 'a@example.com', 'password' => 'x'])->assertTooManyRequests();
    }

    public function test_password_reset_changes_password_and_revokes_tokens(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $user->createToken('app');

        $this->postJson('/api/forgot-password', ['email' => 'onbekend@example.com'])->assertNoContent();
        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertNoContent();

        $token = null;
        Notification::assertSentTo($user, function (ResetPassword $mail) use (&$token, $user) {
            $token = $mail->token;

            return str_contains($mail->toMail($user)->actionUrl, '/wachtwoord-herstellen?token=');
        });

        $payload = ['email' => $user->email, 'password' => 'nieuw-geheim'];
        $this->postJson('/api/reset-password', ['token' => 'fout'] + $payload)->assertUnprocessable();
        $this->postJson('/api/reset-password', ['token' => $token] + $payload)->assertNoContent();
        $this->assertSame(0, $user->tokens()->count());
        $this->postJson('/api/login', $payload)->assertOk();
    }

    public function test_deleting_account_requires_password_and_removes_data(): void
    {
        $log = MaintenanceLog::factory()->create();
        $this->actingAs($log->vehicle->user, 'sanctum');

        $this->deleteJson('/api/user', ['password' => 'fout'])->assertUnprocessable();
        $this->deleteJson('/api/user', ['password' => 'password'])->assertNoContent();
        $this->assertSame([0, 0, 0], [User::count(), Vehicle::count(), MaintenanceLog::count()]);
    }
}
