<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\PhoneImage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * @property PhoneImage $resource
 */
class PhoneImageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $rawUrl = $this->resource->url;
        $parsedPath = parse_url($rawUrl, PHP_URL_PATH);

        if (is_string($parsedPath) && Str::startsWith($parsedPath, '/storage/')) {
            $absoluteUrl = rtrim($request->getSchemeAndHttpHost(), '/').$parsedPath;
        } else {
            $absoluteUrl = Str::startsWith($rawUrl, ['http://', 'https://'])
                ? $rawUrl
                : rtrim($request->getSchemeAndHttpHost(), '/').'/'.ltrim($rawUrl, '/');
        }

        return [
            'id' => $this->resource->id,
            'url' => $absoluteUrl,
            'altText' => $this->resource->alt_text,
            'sortOrder' => $this->resource->sort_order,
            'isPrimary' => $this->resource->is_primary,
        ];
    }
}
