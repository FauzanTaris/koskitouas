<?php

namespace Tests\Feature;

use App\Models\Property;
use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);
    }

    /**
     * Ekstrak seluruh blok JSON-LD dari HTML.
     *
     * @return array<int, array<string, mixed>>
     */
    private function jsonLdBlocks(string $html): array
    {
        preg_match_all(
            '/<script type="application\/ld\+json">(.*?)<\/script>/s',
            $html,
            $matches
        );

        $blocks = [];
        foreach ($matches[1] as $raw) {
            $decoded = json_decode($raw, true);
            $this->assertIsArray($decoded, 'Setiap blok JSON-LD harus valid JSON.');
            $blocks[] = $decoded;
        }

        return $blocks;
    }

    public function test_index_html_redirects_permanently_to_canonical_home(): void
    {
        $response = $this->get('/index.html');

        $response->assertStatus(301);
        $this->assertSame(
            url('/'),
            $response->headers->get('Location'),
            '/index.html harus dialihkan permanen ke / (URL kanonis).'
        );
    }

    public function test_homepage_has_canonical_url_and_website_structured_data(): void
    {
        $html = (string) file_get_contents(public_path('index.html'));

        // Canonical absolut menunjuk URL kanonis beranda.
        $this->assertMatchesRegularExpression(
            '/<link rel="canonical" href="https?:\/\/[^"]+\/">/',
            $html,
            'index.html harus memuat <link rel="canonical"> ke URL kanonis (diakhiri /).'
        );

        // Structured data WebSite dengan SearchAction.
        $blocks = $this->jsonLdBlocks($html);
        $website = null;
        foreach ($blocks as $block) {
            if (($block['@type'] ?? null) === 'WebSite') {
                $website = $block;
            }
        }

        $this->assertNotNull($website, 'index.html harus memuat JSON-LD WebSite.');
        $this->assertSame('https://schema.org', $website['@context']);
        $this->assertSame('KosKito', $website['name']);
        $this->assertMatchesRegularExpression('/^https?:\/\//', (string) ($website['url'] ?? ''));
        $this->assertSame('SearchAction', $website['potentialAction']['@type'] ?? null);
        $this->assertStringContainsString(
            '{search_term_string}',
            (string) json_encode($website['potentialAction'])
        );
    }

    public function test_homepage_keeps_exactly_four_curated_sections(): void
    {
        $html = (string) file_get_contents(public_path('index.html'));
        $homeJs = (string) file_get_contents(public_path('js/pages/home.js'));

        // Empat section kurasi yang bertahan.
        $curated = [
            'sectionKampus' => 'Dekat kampus',
            'cityGrid' => 'Jelajahi daerah',
            'sectionMurah' => 'Harga terjangkau',
            'promoGrid' => 'Promo',
        ];
        foreach ($curated as $id => $label) {
            $this->assertStringContainsString(
                'id="'.$id.'"',
                $html,
                "Section kurasi {$label} ({$id}) harus ada di beranda."
            );
        }

        // Section yang dipangkas tidak boleh muncul lagi.
        $removed = [
            'sectionPilihan',
            'sectionNear',
            'sectionPremium',
            'id="terdekat"',
            'nearNote',
            'nearPoint',
            'nearLocBtn',
        ];
        foreach ($removed as $needle) {
            $this->assertStringNotContainsString(
                $needle,
                $html,
                "Beranda tidak boleh lagi memuat elemen section yang dipangkas: {$needle}"
            );
            $this->assertStringNotContainsString(
                $needle,
                $homeJs,
                "home.js tidak boleh lagi merender elemen section yang dipangkas: {$needle}"
            );
        }

        // Tidak ada sisa logika geolocation / render lama di home.js.
        $this->assertDoesNotMatchRegularExpression(
            '/sectionPilihan|sectionPremium|sectionNear|renderNear|nearLocBtn/',
            $homeJs,
            'home.js harus bersih dari render section yang dihapus.'
        );
    }

    public function test_kos_dekat_unsri_is_server_rendered_with_structured_data(): void
    {
        $expected = Property::query()->where('campuses', 'like', '%unsri%')->count();
        $this->assertGreaterThan(0, $expected, 'Seed harus punya kos dekat UNSRI.');

        $response = $this->get('/kos/dekat-unsri')->assertOk();
        $html = $response->getContent();

        // H1, canonical, dan jumlah kartu = jumlah data di database (tanpa JS).
        $this->assertStringContainsString('<h1>Kos Dekat UNSRI</h1>', $html);
        $this->assertMatchesRegularExpression(
            '/<link rel="canonical" href="[^"]*\/kos\/dekat-unsri">/',
            $html
        );
        $this->assertSame(
            $expected,
            substr_count($html, 'class="prop-card"'),
            'Jumlah kartu kos di HTML harus sama dengan jumlah di database (di-render server).'
        );

        // Setiap nama kos dari database muncul langsung di HTML.
        foreach (Property::query()->where('campuses', 'like', '%unsri%')->get() as $property) {
            $this->assertStringContainsString($property->name, $html);
        }

        // Structured data: BreadcrumbList + ItemList berisi Product & offers IDR.
        $blocks = $this->jsonLdBlocks($html);
        $breadcrumb = null;
        $itemList = null;
        foreach ($blocks as $block) {
            if (($block['@type'] ?? null) === 'BreadcrumbList') {
                $breadcrumb = $block;
            }
            if (($block['@type'] ?? null) === 'ItemList') {
                $itemList = $block;
            }
        }

        $this->assertNotNull($breadcrumb, 'Halaman harus memuat JSON-LD BreadcrumbList.');
        $this->assertSame('Beranda', $breadcrumb['itemListElement'][0]['name'] ?? null);

        $this->assertNotNull($itemList, 'Halaman harus memuat JSON-LD ItemList.');
        $this->assertSame($expected, $itemList['numberOfItems'] ?? null);
        $this->assertCount($expected, $itemList['itemListElement'] ?? []);

        $first = $itemList['itemListElement'][0]['item'] ?? [];
        $this->assertSame('Product', $first['@type'] ?? null);
        $this->assertSame('IDR', $first['offers']['priceCurrency'] ?? null);
        $this->assertArrayHasKey('price', $first['offers'] ?? []);
        $this->assertMatchesRegularExpression('/^https?:\/\//', (string) ($first['url'] ?? ''));
    }

    public function test_index_html_redirect_rules_exist_in_every_layer(): void
    {
        // Apache (shared hosting ArenHost).
        $htaccess = (string) file_get_contents(public_path('.htaccess'));
        $this->assertStringContainsString('R=301', $htaccess);
        $this->assertMatchesRegularExpression(
            '/RewriteCond %\{REQUEST_URI\} \^\(\.\*\?\)\/index\\\.html\$ \[NC\]/',
            $htaccess,
            '.htaccess harus mencocokkan /index.html lewat REQUEST_URI (fungsi di subfolder juga).'
        );
        $this->assertMatchesRegularExpression(
            '/RewriteRule \^index\\\.html\$ (?:%1)?\/\s*\[R=301,L\]/',
            $htaccess,
            '.htaccess harus me-redirect /index.html ke / dengan 301.'
        );

        // Vercel (live cadangan).
        $vercel = json_decode((string) file_get_contents(base_path('../vercel.json')), true);
        $this->assertIsArray($vercel, 'vercel.json harus valid JSON.');
        $redirect = collect($vercel['redirects'] ?? [])->firstWhere('source', '/index.html');
        $this->assertNotNull($redirect, 'vercel.json harus me-redirect /index.html.');
        $this->assertSame('/', $redirect['destination']);
        $this->assertTrue($redirect['permanent'] ?? false, 'Redirect Vercel harus permanen (301).');

        // PHP built-in server (router cadangan untuk demo lokal).
        $router = (string) file_get_contents(base_path('server-router.php'));
        $this->assertStringContainsString("\$uri === '/index.html'", $router);
        $this->assertStringContainsString('header(\'Location: /\', true, 301)', $router);

        // Laravel (lingkungan yang me-rute semua request ke index.php).
        $web = (string) file_get_contents(base_path('routes/web.php'));
        $this->assertMatchesRegularExpression(
            "/Route::get\\('\\/index\\.html',[^;]*redirect\\(\\)->to\\('\\/', 301\\)/s",
            $web,
            'routes/web.php harus me-redirect /index.html ke / dengan 301.'
        );
    }
}
