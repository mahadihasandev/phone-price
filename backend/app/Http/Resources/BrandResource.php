<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * @property array{
 *     id: int,
 *     name: string,
 *     slug: string,
 *     relativeLogoUrl: string|null,
 *     phonesCount: int
 * } $resource
 */
class BrandResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $rawLogo = $this->resource['relativeLogoUrl'];
        $logoUrl = null;

        if ($rawLogo !== null) {
            $parsedPath = parse_url($rawLogo, PHP_URL_PATH);

            if (is_string($parsedPath) && Str::startsWith($parsedPath, '/storage/')) {
                $logoUrl = rtrim($request->getSchemeAndHttpHost(), '/').$parsedPath;
            } else {
                $logoUrl = Str::startsWith($rawLogo, ['http://', 'https://'])
                    ? $rawLogo
                    : rtrim($request->getSchemeAndHttpHost(), '/').'/'.ltrim($rawLogo, '/');
            }
        }

        return [
            'id' => $this->resource['id'],
            'name' => $this->resource['name'],
            'slug' => $this->resource['slug'],
            'logoUrl' => $logoUrl,
            'phonesCount' => $this->resource['phonesCount'],
        ];
    }
}
