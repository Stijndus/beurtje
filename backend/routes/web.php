<?php

use Illuminate\Support\Facades\Route;

// In production the built Angular app sits in public/. Any path that is not a
// file or an API route belongs to its router.
Route::fallback(function () {
    $index = public_path('index.html');
    abort_if(request()->is('api/*') || ! is_file($index), 404);

    return response()->file($index, ['Cache-Control' => 'no-cache']);
})->withoutMiddleware('web');
