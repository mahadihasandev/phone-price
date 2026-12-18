<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Testing\Fluent\AssertableJson;
use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    public function test_api_health_endpoint_returns_standardized_response(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertOk()
            ->assertJson(fn (AssertableJson $json) => $json
                ->where('success', true)
                ->where('data.status', 'ok')
                ->where('data.environment', 'testing')
                ->has('data.timestamp')
                ->etc()
            );
    }

    public function test_api_v1_health_endpoint_returns_standardized_response(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertOk()
            ->assertJson(fn (AssertableJson $json) => $json
                ->where('success', true)
                ->where('data.status', 'ok')
                ->where('data.environment', 'testing')
                ->has('data.timestamp')
                ->etc()
            );
    }

    public function test_missing_api_route_returns_standardized_json_error(): void
    {
        $response = $this->getJson('/api/v1/non-existent-endpoint');

        $response->assertNotFound()
            ->assertJsonStructure([
                'success',
                'message',
            ])
            ->assertJson([
                'success' => false,
            ]);
    }
}
