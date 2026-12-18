<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Admin;

use App\Actions\Analytics\GetDashboardStatsAction;
use App\Http\Controllers\Controller;
use Illuminate\View\View;

final class AnalyticsController extends Controller
{
    public function __invoke(GetDashboardStatsAction $getDashboardStats): View
    {
        return view('admin.analytics.index', [
            'stats' => $getDashboardStats->execute(),
        ]);
    }
}
