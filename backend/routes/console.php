<?php

use App\Console\Commands\SendServiceReminders;
use Illuminate\Support\Facades\Schedule;

Schedule::command(SendServiceReminders::class)->dailyAt('08:00')->timezone('Europe/Amsterdam');
