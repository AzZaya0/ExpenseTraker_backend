<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // On Azure, HTTPS ends at Azure's front end, so tell Laravel
        // to always build https:// links in production.
        if ($this->app->environment('production')) {
            URL::forceScheme('https');
        }
    }
}
