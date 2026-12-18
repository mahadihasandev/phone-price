<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Admin;

use App\Actions\Analytics\GetDashboardStatsAction;
use App\Http\Controllers\Controller;
use Illuminate\View\View;

final class DashboardController extends Controller
{
    public function __invoke(GetDashboardStatsAction $getDashboardStats): View
    {
        $stats = $getDashboardStats->execute();

        return view('admin.dashboard', [
            'stats' => $stats,
        ]);
    }
}
