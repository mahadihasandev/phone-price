<?php

declare(strict_types=1);

namespace App\Enums;

enum SystemStatus: string
{
    case Ok = 'ok';
    case Degraded = 'degraded';
}
