<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            // If a category is deleted, its expenses become "Uncategorised"
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title', 100);
            $table->decimal('amount', 10, 2);
            $table->date('spent_on');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'spent_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};
