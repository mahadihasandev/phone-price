<?php

declare(strict_types=1);

namespace App\Traits;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;
use Symfony\Component\HttpFoundation\Response;

trait ApiResponse
{
    /**
     * Return a standardized success JSON response.
     *
     * @param  JsonResource|array<string, mixed>|null  $data
     */
    protected function successResponse(
        JsonResource|array|null $data = null,
        ?string $message = null,
        int $statusCode = Response::HTTP_OK,
    ): JsonResponse {
        $payload = [
            'success' => true,
            'data' => $data instanceof JsonResource ? $data->resolve(request()) : $data,
        ];

        if ($message !== null) {
            $payload['message'] = $message;
        }

        return response()->json($payload, $statusCode);
    }

    /**
     * Return a standardized 201 Created JSON response.
     *
     * @param  JsonResource|array<string, mixed>|null  $data
     */
    protected function createdResponse(
        JsonResource|array|null $data = null,
        string $message = 'Resource created successfully.',
    ): JsonResponse {
        return $this->successResponse($data, $message, Response::HTTP_CREATED);
    }

    /**
     * Return a standardized 204 No Content response.
     */
    protected function noContentResponse(): JsonResponse
    {
        return response()->json(null, Response::HTTP_NO_CONTENT);
    }

    /**
     * Return a standardized paginated JSON response matching frontend PaginatedResponse<T>.
     *
     * @template TModel of mixed
     *
     * @param  LengthAwarePaginator<int, TModel>  $paginator
     * @param  class-string<JsonResource>|null  $resourceClass
     */
    protected function paginatedResponse(
        LengthAwarePaginator $paginator,
        ?string $resourceClass = null,
        ?string $message = null,
    ): JsonResponse {
        $items = $resourceClass !== null
            ? $resourceClass::collection($paginator->items())->resolve(request())
            : $paginator->items();

        $payload = [
            'success' => true,
            'data' => [
                'items' => $items,
                'total' => $paginator->total(),
                'page' => $paginator->currentPage(),
                'pageSize' => $paginator->perPage(),
                'totalPages' => $paginator->lastPage(),
            ],
        ];

        if ($message !== null) {
            $payload['message'] = $message;
        }

        return response()->json($payload, Response::HTTP_OK);
    }

    /**
     * Return a standardized error JSON response.
     *
     * @param  array<string, mixed>|null  $errors
     */
    protected function errorResponse(
        string $message,
        int $statusCode = Response::HTTP_BAD_REQUEST,
        ?array $errors = null,
    ): JsonResponse {
        $payload = [
            'success' => false,
            'message' => $message,
        ];

        if ($errors !== null) {
            $payload['errors'] = $errors;
        }

        return response()->json($payload, $statusCode);
    }
}
