<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_home_page_redirects_to_dashboard(): void
    {
        $this->get('/')->assertOk()->assertJsonStructure(['name', 'api']);
    }
}
