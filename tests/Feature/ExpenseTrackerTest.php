<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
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

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
        $this->get('/expenses')->assertRedirect('/login');
    }

    public function test_a_user_can_register_and_gets_default_categories(): void
    {
        $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertRedirect('/dashboard');

        $this->assertAuthenticated();
        $user = User::where('email', 'test@example.com')->first();
        $this->assertCount(count(User::DEFAULT_CATEGORIES), $user->categories);
    }

    public function test_a_user_can_log_in_and_out(): void
    {
        $user = User::factory()->create(['password' => 'secret-pass']);

        $this->post('/login', ['email' => $user->email, 'password' => 'wrong'])
            ->assertSessionHasErrors('email');
        $this->assertGuest();

        $this->post('/login', ['email' => $user->email, 'password' => 'secret-pass'])
            ->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);

        $this->post('/logout')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_a_user_can_add_edit_and_delete_an_expense(): void
    {
        $user = $this->makeUser();
        $category = $user->categories()->first();

        $this->actingAs($user)->post('/expenses', [
            'title' => 'Groceries',
            'amount' => '45.50',
            'spent_on' => now()->toDateString(),
            'category_id' => $category->id,
        ])->assertRedirect('/expenses');

        $expense = $user->expenses()->first();
        $this->assertSame('Groceries', $expense->title);
        $this->assertEquals(45.50, $expense->amount);

        $this->actingAs($user)->put("/expenses/{$expense->id}", [
            'title' => 'Big shop',
            'amount' => '60',
            'spent_on' => now()->toDateString(),
        ])->assertRedirect('/expenses');
        $this->assertSame('Big shop', $expense->fresh()->title);

        $this->actingAs($user)->delete("/expenses/{$expense->id}");
        $this->assertDatabaseMissing('expenses', ['id' => $expense->id]);
    }

    public function test_expense_validation_rejects_bad_input(): void
    {
        $user = $this->makeUser();

        $this->actingAs($user)->post('/expenses', [
            'title' => '',
            'amount' => '-5',
            'spent_on' => now()->addDays(3)->toDateString(), // future date
        ])->assertSessionHasErrors(['title', 'amount', 'spent_on']);

        $this->assertSame(0, $user->expenses()->count());
    }

    public function test_a_user_cannot_touch_another_users_expense(): void
    {
        $owner = $this->makeUser();
        $intruder = $this->makeUser();

        $expense = $owner->expenses()->create([
            'title' => 'Rent', 'amount' => 800, 'spent_on' => now()->toDateString(),
        ]);

        $this->actingAs($intruder)->get("/expenses/{$expense->id}/edit")->assertForbidden();
        $this->actingAs($intruder)->put("/expenses/{$expense->id}", [
            'title' => 'Hacked', 'amount' => 1, 'spent_on' => now()->toDateString(),
        ])->assertForbidden();
        $this->actingAs($intruder)->delete("/expenses/{$expense->id}")->assertForbidden();

        $this->assertSame('Rent', $expense->fresh()->title);
        $this->actingAs($intruder)->get('/expenses')->assertDontSee('Rent');
    }

    public function test_a_user_cannot_use_another_users_category(): void
    {
        $user = $this->makeUser();
        $otherCategory = $this->makeUser()->categories()->first();

        $this->actingAs($user)->post('/expenses', [
            'title' => 'Coffee', 'amount' => 3, 'spent_on' => now()->toDateString(),
            'category_id' => $otherCategory->id,
        ])->assertSessionHasErrors('category_id');
    }

    public function test_dashboard_shows_monthly_total_and_budget_warning(): void
    {
        $user = $this->makeUser();
        $month = now()->format('Y-m');

        $user->expenses()->create(['title' => 'A', 'amount' => 70, 'spent_on' => now()->toDateString()]);
        $user->expenses()->create(['title' => 'B', 'amount' => 50, 'spent_on' => now()->toDateString()]);
        $this->actingAs($user)->post('/budget', ['month' => $month, 'amount' => 100]);

        $this->actingAs($user)->get('/dashboard')
            ->assertOk()
            ->assertSee('£120.00')
            ->assertSee('over your budget');
    }

    public function test_expenses_can_be_filtered_and_exported(): void
    {
        $user = $this->makeUser();
        $user->expenses()->create(['title' => 'Train ticket', 'amount' => 20, 'spent_on' => now()->toDateString()]);
        $user->expenses()->create(['title' => 'Cinema', 'amount' => 12, 'spent_on' => now()->toDateString()]);

        $this->actingAs($user)->get('/expenses?search=Train')
            ->assertSee('Train ticket')
            ->assertDontSee('Cinema');

        $csv = $this->actingAs($user)->get('/expenses/export')->assertOk()->streamedContent();
        $this->assertStringContainsString('Train ticket', $csv);
        $this->assertStringContainsString('Cinema', $csv);
    }

    public function test_a_user_can_manage_categories(): void
    {
        $user = $this->makeUser();

        $this->actingAs($user)->post('/categories', ['name' => 'Gym'])->assertSessionHasNoErrors();
        $this->actingAs($user)->post('/categories', ['name' => 'Gym'])->assertSessionHasErrors('name');

        $gym = $user->categories()->where('name', 'Gym')->first();
        $expense = $user->expenses()->create([
            'title' => 'Membership', 'amount' => 30, 'spent_on' => now()->toDateString(), 'category_id' => $gym->id,
        ]);

        $this->actingAs($user)->delete("/categories/{$gym->id}");
        $this->assertNull($expense->fresh()->category_id); // expense kept, now uncategorised
    }
}
