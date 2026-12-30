<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        JsonResource::withoutWrapping();

        RateLimiter::for('auth', function (Request $request) {
            $email = $request->input('email');

            return [
                Limit::perMinute(20)->by('ip:'.$request->ip()),
                Limit::perMinute(6)->by('account:'.($request->user()?->id ?? (is_string($email) ? Str::lower($email) : $request->ip()))),
            ];
        });

        ResetPassword::toMailUsing(fn (User $user, string $token) => (new MailMessage)
            ->subject('Nieuw wachtwoord instellen')
            ->greeting("Hoi {$user->name},")
            ->line('Je hebt gevraagd om een nieuw wachtwoord voor Beurtje.')
            ->action('Wachtwoord instellen', rtrim(config('app.frontend_url'), '/').'/wachtwoord-herstellen?'.http_build_query([
                'token' => $token,
                'email' => $user->email,
            ]))
            ->line('Deze link is 60 minuten geldig. Heb je dit niet gevraagd, dan hoef je niets te doen.'));
    }
}
