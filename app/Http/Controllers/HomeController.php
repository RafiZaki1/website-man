<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Stage 1 home: layout + intro from settings. Dynamic sections arrive in stage 3.
     */
    public function __invoke(): Response
    {
        return Inertia::render('Home');
    }
}
