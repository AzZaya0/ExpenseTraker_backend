<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ExpenseTrackerTest extends TestCase
{
    use RefreshDatabase;

    private function makeUser(): User
    {
        $user = User::factory()->create();
        $user->createDefaultCategories();

        return $user;
    }

    public function test_guests_get_401_from_protected_endpoints(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
        $this->getJson('/api/expenses')->assertUnauthorized();
        // Even without an Accept header the API answers with JSON, not a redirect
        $this->get('/api/expenses')->assertUnauthorized()->assertJson(['message' => 'Unauthenticated.']);
    }

    public function test_a_user_can_register_and_gets_default_categories(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated()->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token']);

        $user = User::where('email', 'test@example.com')->first();
        $this->assertCount(count(User::DEFAULT_CATEGORIES), $user->categories);
    }

    public function test_a_user_can_log_in_use_the_token_and_log_out(): void
    {
        $user = User::factory()->create(['password' => 'secret-pass']);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong'])
            ->assertUnprocessable()->assertJsonValidationErrors('email');

        $token = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'secret-pass'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/user')->assertOk()->assertJsonPath('data.email', $user->email);

        $this->withToken($token)->postJson('/api/logout')->assertOk();
        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_a_user_can_add_view_edit_and_delete_an_expense(): void
    {
        $user = $this->makeUser();
        $category = $user->categories()->first();
        Sanctum::actingAs($user);

        $id = $this->postJson('/api/expenses', [
            'title' => 'Groceries',
            'amount' => '45.50',
            'spent_on' => now()->toDateString(),
            'category_id' => $category->id,
        ])->assertCreated()
            ->assertJsonPath('data.title', 'Groceries')
            ->assertJsonPath('data.amount', 45.5)
            ->assertJsonPath('data.category.name', $category->name)
            ->json('data.id');

        $this->getJson("/api/expenses/{$id}")->assertOk()->assertJsonPath('data.spent_on', now()->toDateString());

        $this->putJson("/api/expenses/{$id}", [
            'title' => 'Big shop',
            'amount' => '60',
            'spent_on' => now()->toDateString(),
            'category_id' => null, // the client sends null for "Uncategorised"
        ])->assertOk()->assertJsonPath('data.title', 'Big shop')->assertJsonPath('data.category', null);

        $this->deleteJson("/api/expenses/{$id}")->assertOk();
        $this->assertDatabaseMissing('expenses', ['id' => $id]);
    }

    public function test_expense_validation_rejects_bad_input(): void
    {
        $user = $this->makeUser();
        Sanctum::actingAs($user);

        $this->postJson('/api/expenses', [
            'title' => '',
            'amount' => '-5',
            'spent_on' => now()->addDays(3)->toDateString(), // future date
        ])->assertUnprocessable()->assertJsonValidationErrors(['title', 'amount', 'spent_on']);

        $this->assertSame(0, $user->expenses()->count());
    }

    public function test_a_user_cannot_touch_another_users_expense(): void
    {
        $owner = $this->makeUser();
        $intruder = $this->makeUser();

        $expense = $owner->expenses()->create([
            'title' => 'Rent', 'amount' => 800, 'spent_on' => now()->toDateString(),
        ]);

        Sanctum::actingAs($intruder);
        $this->getJson("/api/expenses/{$expense->id}")->assertForbidden();
        $this->putJson("/api/expenses/{$expense->id}", [
            'title' => 'Hacked', 'amount' => 1, 'spent_on' => now()->toDateString(),
        ])->assertForbidden();
        $this->deleteJson("/api/expenses/{$expense->id}")->assertForbidden();

        $this->assertSame('Rent', $expense->fresh()->title);
        $this->getJson('/api/expenses')->assertJsonCount(0, 'data');
    }

    public function test_a_user_cannot_use_another_users_category(): void
    {
        $user = $this->makeUser();
        $otherCategory = $this->makeUser()->categories()->first();
        Sanctum::actingAs($user);

        $this->postJson('/api/expenses', [
            'title' => 'Coffee', 'amount' => 3, 'spent_on' => now()->toDateString(),
            'category_id' => $otherCategory->id,
        ])->assertJsonValidationErrors('category_id');

        $this->deleteJson("/api/categories/{$otherCategory->id}")->assertForbidden();
    }

    public function test_dashboard_returns_monthly_total_and_budget(): void
    {
        $user = $this->makeUser();
        $month = now()->format('Y-m');
        Sanctum::actingAs($user);

        $user->expenses()->create(['title' => 'A', 'amount' => 70, 'spent_on' => now()->toDateString()]);
        $user->expenses()->create(['title' => 'B', 'amount' => 50, 'spent_on' => now()->toDateString()]);
        $this->putJson('/api/budget', ['month' => $month, 'amount' => 100])->assertOk();

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('month', $month)
            ->assertJsonPath('total', 120)
            ->assertJsonPath('count', 2)
            ->assertJsonPath('budget', 100)
            ->assertJsonPath('by_category.0.name', 'Uncategorised')
            ->assertJsonPath('by_category.0.count', 2)
            ->assertJsonCount(6, 'monthly')
            ->assertJsonCount(2, 'recent');
    }

    public function test_dashboard_returns_pace_and_insight_data(): void
    {
        $user = $this->makeUser();
        Sanctum::actingAs($user);
        $food = $user->categories()->where('name', 'Food')->first();

        // Selected month: March 2026, food on the 2nd and 2nd again, plus one on the 10th
        $user->expenses()->create(['title' => 'Shop', 'amount' => 40, 'spent_on' => '2026-03-02', 'category_id' => $food->id]);
        $user->expenses()->create(['title' => 'Snack', 'amount' => 5, 'spent_on' => '2026-03-02', 'category_id' => $food->id]);
        $user->expenses()->create(['title' => 'Laptop', 'amount' => 900, 'spent_on' => '2026-03-10']);
        // Previous 3 months: £60 of food in total → £20 a month on average
        $user->expenses()->create(['title' => 'Old shop', 'amount' => 60, 'spent_on' => '2026-01-15', 'category_id' => $food->id]);
        // Outside the 3-month window: must not count
        $user->expenses()->create(['title' => 'Ancient', 'amount' => 999, 'spent_on' => '2025-11-30', 'category_id' => $food->id]);
        $user->budgets()->create(['month' => '2026-02', 'amount' => 500]);
        $user->budgets()->create(['month' => '2026-03', 'amount' => 800]);

        $response = $this->getJson('/api/dashboard?month=2026-03')->assertOk();

        $daily = $response->json('daily');
        $this->assertCount(31, $daily);
        $this->assertEquals(45, $daily[1]); // the 2nd (two expenses added up)
        $this->assertEquals(900, $daily[9]); // the 10th
        $this->assertEquals(0, $daily[0]);

        $response->assertJsonPath('largest.title', 'Laptop')
            ->assertJsonPath('monthly.5.month', '2026-03')
            ->assertJsonPath('monthly.5.budget', 800)
            ->assertJsonPath('monthly.4.budget', 500)
            ->assertJsonPath('monthly.3.budget', null)
            ->assertJsonFragment(['name' => 'Food', 'average' => 20]);
    }

    public function test_expenses_can_be_filtered_and_exported(): void
    {
        $user = $this->makeUser();
        Sanctum::actingAs($user);
        $user->expenses()->create(['title' => 'Train ticket', 'amount' => 20, 'spent_on' => now()->toDateString()]);
        $user->expenses()->create(['title' => 'Cinema', 'amount' => 12, 'spent_on' => now()->toDateString()]);

        $this->getJson('/api/expenses?search=Train')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Train ticket')
            ->assertJsonPath('filtered_total', 20)
            ->assertJsonPath('meta.total', 1);

        $csv = $this->get('/api/expenses/export')->assertOk()->streamedContent();
        $this->assertStringContainsString('Train ticket', $csv);
        $this->assertStringContainsString('Cinema', $csv);
    }

    public function test_a_user_can_manage_categories(): void
    {
        $user = $this->makeUser();
        Sanctum::actingAs($user);

        $this->postJson('/api/categories', ['name' => 'Gym'])->assertCreated();
        $this->postJson('/api/categories', ['name' => 'Gym'])->assertJsonValidationErrors('name');

        $gym = $user->categories()->where('name', 'Gym')->first();
        $expense = $user->expenses()->create([
            'title' => 'Membership', 'amount' => 30, 'spent_on' => now()->toDateString(), 'category_id' => $gym->id,
        ]);

        $this->getJson('/api/categories')
            ->assertJsonFragment(['name' => 'Gym', 'expenses_count' => 1, 'expenses_total' => 30]);

        $this->deleteJson("/api/categories/{$gym->id}")->assertOk();
        $this->assertNull($expense->fresh()->category_id); // expense kept, now uncategorised
    }

    public function test_a_user_can_rename_a_category_but_not_to_a_duplicate(): void
    {
        $user = $this->makeUser();
        Sanctum::actingAs($user);
        $food = $user->categories()->where('name', 'Food')->first();

        $this->putJson("/api/categories/{$food->id}", ['name' => 'Groceries'])
            ->assertOk()->assertJsonPath('data.name', 'Groceries');
        $this->putJson("/api/categories/{$food->id}", ['name' => 'Bills'])->assertJsonValidationErrors('name');
        $this->putJson("/api/categories/{$food->id}", ['name' => 'Groceries'])->assertOk(); // same name is fine

        $other = $this->makeUser()->categories()->first();
        $this->putJson("/api/categories/{$other->id}", ['name' => 'Mine now'])->assertForbidden();
    }

    public function test_a_user_can_update_their_profile_and_password(): void
    {
        $user = User::factory()->create(['password' => 'old-password']);
        $taken = User::factory()->create();
        $token = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'old-password'])->json('token');
        $otherDevice = $user->createToken('phone')->plainTextToken;

        $this->withToken($token)->putJson('/api/user', ['name' => 'New Name', 'email' => $taken->email])
            ->assertJsonValidationErrors('email');
        $this->withToken($token)->putJson('/api/user', ['name' => 'New Name', 'email' => 'new@example.com'])
            ->assertOk()->assertJsonPath('data.name', 'New Name');

        $this->withToken($token)->putJson('/api/user/password', [
            'current_password' => 'wrong', 'password' => 'new-password', 'password_confirmation' => 'new-password',
        ])->assertJsonValidationErrors('current_password');

        $this->withToken($token)->putJson('/api/user/password', [
            'current_password' => 'old-password', 'password' => 'new-password', 'password_confirmation' => 'new-password',
        ])->assertOk();

        // This session stays signed in, every other device is signed out
        $this->assertSame(1, $user->tokens()->count());
        $this->app['auth']->forgetGuards();
        $this->withToken($otherDevice)->getJson('/api/user')->assertUnauthorized();
        $this->postJson('/api/login', ['email' => 'new@example.com', 'password' => 'new-password'])->assertOk();
    }

    public function test_expenses_page_size_can_be_chosen(): void
    {
        $user = $this->makeUser();
        Sanctum::actingAs($user);
        foreach (range(1, 12) as $i) {
            $user->expenses()->create(['title' => "E$i", 'amount' => 1, 'spent_on' => now()->toDateString()]);
        }

        $this->getJson('/api/expenses?per_page=5')->assertJsonCount(5, 'data')->assertJsonPath('meta.last_page', 3);
        $this->getJson('/api/expenses?per_page=1000')->assertJsonValidationErrors('per_page');
    }
}
