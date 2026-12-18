<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Services\OtpTokenService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\TestCase;

class SecurityChecklistTest extends TestCase
{
    use RefreshDatabase;

    public function test_frame_guard_and_security_headers_are_applied_to_web_responses(): void
    {
        $response = $this->get('/admin/login');

        $response->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Content-Security-Policy', "frame-ancestors 'none'")
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_unverified_user_cannot_login(): void
    {
        User::factory()->admin()->unverified()->create([
            'email' => 'unverified@phoneprice.test',
            'password' => Hash::make('Secret@123'),
        ]);

        $response = $this->post('/admin/login', [
            'email' => 'unverified@phoneprice.test',
            'password' => 'Secret@123',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_user_receives_uuid_and_user_edit_route_binds_by_uuid(): void
    {
        $admin = User::factory()->admin()->create();

        $this->assertTrue(Str::isUuid($admin->uuid));

        $this->actingAs($admin)
            ->get("/admin/users/{$admin->uuid}/edit")
            ->assertOk()
            ->assertSee($admin->uuid);

        $this->actingAs($admin)
            ->get("/admin/users/{$admin->id}/edit")
            ->assertNotFound();
    }

    public function test_validate_uploaded_files_middleware_blocks_dangerous_extensions(): void
    {
        $admin = User::factory()->admin()->create();

        $dangerousFile = UploadedFile::fake()->create('exploit.php', 10, 'application/x-php');

        $response = $this->actingAs($admin)
            ->from('/admin/phones/create')
            ->post('/admin/phones', [
                'name' => 'Test Phone',
                'images' => [$dangerousFile],
            ]);

        $response->assertRedirect('/admin/phones/create');
        $response->assertSessionHas('file_error_message', 'File upload blocked for security reasons.');
    }

    public function test_validate_uploaded_files_middleware_blocks_files_over_2mb(): void
    {
        $admin = User::factory()->admin()->create();

        $oversizedImage = UploadedFile::fake()->create('large.jpg', 2500, 'image/jpeg');

        $response = $this->actingAs($admin)
            ->from('/admin/phones/create')
            ->post('/admin/phones', [
                'name' => 'Test Phone',
                'images' => [$oversizedImage],
            ]);

        $response->assertRedirect('/admin/phones/create');
        $response->assertSessionHas('file_error_message', 'File upload blocked for security reasons.');
    }

    public function test_otp_token_service_uses_uuid_token_and_verifies_once(): void
    {
        $user = User::factory()->admin()->create();
        $otpService = app(OtpTokenService::class);

        $issued = $otpService->issue($user);

        $this->assertTrue(Str::isUuid($issued['token']));
        $this->assertSame(6, strlen($issued['otp']));

        $this->assertNull($otpService->verify($issued['token'], '000000'));

        $verifiedUser = $otpService->verify($issued['token'], $issued['otp']);
        $this->assertNotNull($verifiedUser);
        $this->assertSame($user->uuid, $verifiedUser->uuid);

        // Single-use token: second verification fails
        $this->assertNull($otpService->verify($issued['token'], $issued['otp']));
    }
}
