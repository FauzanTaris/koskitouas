<?php

namespace Tests\Feature;

use App\Models\Promo;
use App\Models\Property;
use App\Models\Review;
use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);
    }

    public function test_home_stats_are_computed_from_database(): void
    {
        $response = $this->getJson('/api/home-stats')->assertOk();

        $totals = Property::query()->selectRaw(
            'COALESCE(SUM(total_rooms), 0) as total_rooms,
             COALESCE(SUM(available_rooms), 0) as available_rooms,
             COALESCE(SUM(reviews), 0) as property_reviews,
             COALESCE(SUM(rating * reviews), 0) as rating_points'
        )->first();

        $totalRooms = (int) $totals->total_rooms;
        $availableRooms = (int) $totals->available_rooms;
        $propertyReviews = (int) $totals->property_reviews;
        $expectedOccupancy = $totalRooms > 0
            ? (int) round(($totalRooms - $availableRooms) / $totalRooms * 100)
            : 0;
        $expectedRating = $propertyReviews > 0
            ? round(((float) $totals->rating_points) / $propertyReviews, 1)
            : round((float) Property::query()->avg('rating'), 1);

        $response->assertJsonPath('verifiedKos', Property::count())
            ->assertJsonPath('totalRooms', $totalRooms)
            ->assertJsonPath('availableRooms', $availableRooms)
            ->assertJsonPath('totalReviews', $propertyReviews + Review::count())
            ->assertJsonPath('occupancy', $expectedOccupancy)
            ->assertJsonPath('rating', $expectedRating);

        $this->assertGreaterThanOrEqual(1, $response->json('rating'));
        $this->assertLessThanOrEqual(5, $response->json('rating'));
    }

    public function test_expired_promo_is_not_listed(): void
    {
        $response = $this->getJson('/api/promos')->assertOk();

        $codes = array_column($response->json('promos'), 'code');

        $this->assertNotContains('KOSKITO150', $codes);
        $this->assertContains('SURVEI100', $codes);
        $this->assertContains('PANJANG6', $codes);
    }

    public function test_expired_promo_code_is_rejected_by_server(): void
    {
        $this->getJson('/api/promos/KOSKITO150')
            ->assertStatus(410)
            ->assertJsonPath('error', 'Promo sudah tidak berlaku');
    }

    public function test_valid_promo_code_is_accepted_by_server(): void
    {
        $this->getJson('/api/promos/SURVEI100')
            ->assertOk()
            ->assertJsonPath('code', 'SURVEI100')
            ->assertJsonPath('active', true);
    }

    public function test_unknown_promo_code_returns_not_found(): void
    {
        $this->getJson('/api/promos/TIDAK-ADA')->assertNotFound();
    }

    public function test_inactive_promo_is_hidden_and_rejected(): void
    {
        Promo::query()->where('code', 'PANJANG6')->update(['active' => false]);

        $codes = array_column($this->getJson('/api/promos')->assertOk()->json('promos'), 'code');
        $this->assertNotContains('PANJANG6', $codes);

        $this->getJson('/api/promos/PANJANG6')->assertStatus(410);
    }

    public function test_verification_criteria_page_is_public(): void
    {
        $this->get('/verifikasi')->assertOk();

        $html = (string) file_get_contents(public_path('verifikasi.html'));

        $this->assertStringContainsString('Kriteria Verifikasi', $html);
    }

    public function test_homepage_has_no_manually_typed_stat_numbers(): void
    {
        $html = (string) file_get_contents(public_path('index.html'));

        $typedNumbers = [
            '3.800+',
            '8 kampus',
            '4,8 / 5,0',
            '3 kamar baru',
            '+38%',
            '3.241',
            'Berakhir 30 Nov 2026',
            'KOSKITO150',
            '<a class="store-btn" href="#">',
            'Rp750.000',
        ];

        foreach ($typedNumbers as $needle) {
            $this->assertStringNotContainsString($needle, $html, "Homepage masih memuat angka/klaim ketik manual: {$needle}");
        }

        $this->assertStringContainsString('id="statKos"', $html);
        $this->assertStringContainsString('id="statOcc"', $html);
        $this->assertStringContainsString('id="promoGrid"', $html);
        $this->assertStringContainsString('href="verifikasi.html"', $html);
    }

    public function test_frontend_data_counts_match_properties(): void
    {
        $files = $this->frontendFiles();
        $dataJs = $files['js/data.js'];

        // Nilai klaim manual lama tidak boleh lagi muncul.
        $banned = [
            'kos: 540',
            'kos: 538',
            'kos: 3842',
            'kos: 218',
            'kos: 120',
            'from: 750000',
            'Mulai dari Rp750.000',
            'Wilayah · 356 kos',
        ];
        foreach ($banned as $needle) {
            $this->assertStringNotContainsString(
                $needle,
                $dataJs,
                "data.js masih memuat klaim lama: {$needle}"
            );
        }

        // Tidak ada lagi konstanta jumlah kos (kos: <angka>) maupun string
        // jumlah statis "… · N kos" di sumber data — dihitung saat runtime.
        $this->assertDoesNotMatchRegularExpression(
            '/\bkos:\s*\d+/',
            $dataJs,
            'data.js tidak boleh memuat konstanta jumlah kos (kos: <angka>).'
        );
        $this->assertDoesNotMatchRegularExpression(
            '/(Kota|Kampus|Area)\s*·\s*\d+\s*kos/',
            $dataJs,
            'data.js tidak boleh memuat string jumlah kos statis.'
        );

        // Harga minimum kota tetap ada (bukan klaim jumlah kos).
        $this->assertStringContainsString('from: 500000', $dataJs);

        // Skrip runtime: hitungan konsisten dengan properties, dan mengubah
        // SATU properti mengubah hitungannya (bukan angka mati).
        $script = dirname(base_path()).'/tools/checks/count-kos-runtime.js';
        $this->assertFileExists($script, 'Skrip count-kos-runtime.js harus ada.');

        $output = [];
        $exitCode = 0;
        exec(
            'node '.escapeshellarg($script).' '.escapeshellarg(public_path('js/data.js')).' 2>&1',
            $output,
            $exitCode
        );
        $this->assertSame(
            0,
            $exitCode,
            'count-kos-runtime.js harus lolos: '.implode("\n", $output)
        );
        $this->assertStringContainsString('"ok":true', implode("\n", $output));

        // Konsumen memakai fungsi hitung runtime, bukan properti .kos statis.
        foreach (['js/pages/home.js', 'js/pages/search.js', 'js/chatbot.js'] as $file) {
            $content = (string) file_get_contents(public_path($file));
            $this->assertDoesNotMatchRegularExpression(
                '/\.kos\b|\bkos:\s*\d+/',
                $content,
                "{$file} tidak boleh membaca properti .kos statis."
            );
        }

        $homeJs = $files['js/pages/home.js'];
        $searchJs = (string) file_get_contents(public_path('js/pages/search.js'));
        $this->assertStringContainsString('D.countByCampus(c.id)', $homeJs);
        $this->assertStringContainsString('D.countByDistrict(a.name)', $homeJs);
        $this->assertStringContainsString('D.subOf(s)', $homeJs);
        $this->assertStringContainsString('D.subOf(s)', $searchJs);
        $this->assertStringContainsString('D.countByCampus(c.id)', (string) file_get_contents(public_path('js/chatbot.js')));
    }

    public function test_frontend_property_images_have_unique_first_image_in_order(): void
    {
        $files = $this->frontendFiles();
        $dataJs = $files['js/data.js'];

        $this->assertSame(180, preg_match_all('/images: \[([^\]]*)\]/', $dataJs, $blocks));

        $previousFirst = null;
        foreach ($blocks[1] as $index => $block) {
            $first = null;
            preg_match('/"([^"]+)"/', $block, $firstMatch);
            $first = $firstMatch[1] ?? null;
            $this->assertNotNull(
                $first,
                'Properti ke-'.($index + 1).' harus punya gambar pertama.'
            );

            if ($previousFirst !== null) {
                $this->assertNotSame(
                    $first,
                    $previousFirst,
                    'Gambar pertama properti ke-'.($index + 1).' duplikat dengan predecessor.'
                );
            }
            $previousFirst = $first;

            preg_match_all('/"([^"]+)"/', $block, $images);
            $this->assertCount(5, $images[1], 'Properti ke-'.($index + 1).' harus punya 5 gambar.');
            $this->assertCount(5, array_unique($images[1]), 'Properti ke-'.($index + 1).' gambar tidak unik.');
        }
    }

    public function test_all_listing_image_files_exist_on_disk(): void
    {
        $dataJs = (string) file_get_contents(public_path('js/data.js'));

        $this->assertSame(180, preg_match_all('/images: \[([^\]]*)\]/', $dataJs, $blocks));

        $referenced = [];
        foreach ($blocks[1] as $block) {
            preg_match_all('/"([^"]+)"/', $block, $matches);
            foreach ($matches[1] as $path) {
                $referenced[$path] = true;
            }
        }

        $this->assertNotEmpty($referenced, 'data.js harus mereferensikan gambar listing.');

        $missing = [];
        foreach (array_keys($referenced) as $path) {
            if (! is_file(public_path($path))) {
                $missing[] = $path;
            }
        }

        $this->assertSame(
            [],
            $missing,
            'File gambar listing berikut tidak ada di public/: '.implode(', ', $missing)
        );

        // Foto kamar tersedia sebagai pool (minimal 17 foto unik).
        $roomPhotos = glob(public_path('images/kos/room-*.jpg')) ?: [];
        $this->assertGreaterThanOrEqual(17, count($roomPhotos), 'Pool foto kamar minimal 17 file.');

        // Banner pemilik memakai foto gedung, bukan foto orang.
        $this->assertFileExists(public_path('images/banner-owner.jpg'));
        $this->assertGreaterThan(
            20000,
            (int) filesize(public_path('images/banner-owner.jpg')),
            'banner-owner.jpg harus berupa foto asli, bukan file kosong.'
        );
    }

    public function test_cheap_section_min_price_comes_from_data(): void
    {
        $files = $this->frontendFiles();
        $index = $files['index.html'];
        $homeJs = $files['js/pages/home.js'];

        // HTML memakai id, bukan angka ketik manual; renderCheap mengisi dari min price.
        $this->assertStringContainsString('id="cheapMin"', $index);
        $this->assertStringNotContainsString('Rp750.000', $index);
        $this->assertStringContainsString('Mulai dari Rp500.000 per bulan', $index);
        $this->assertStringContainsString('cheapMin', $homeJs);
        $this->assertStringContainsString('num(list[0].price)', $homeJs);
        $this->assertStringNotContainsString('return 750000', $homeJs);
    }

    public function test_seed_data_images_match_frontend_data(): void
    {
        $dataJs = (string) file_get_contents(public_path('js/data.js'));
        $seed = json_decode((string) file_get_contents(database_path('seed/data.json')), true);

        $this->assertNotNull($seed, 'Seed data.json harus valid JSON.');
        $this->assertCount(180, $seed['properties']);

        $this->assertSame(180, preg_match_all('/images: \[([^\]]*)\]/', $dataJs, $blocks));

        foreach ($blocks[1] as $index => $block) {
            $images = preg_split('/,\s*/', trim($block));
            $images = array_map(function ($image) {
                return trim($image, '"');
            }, $images);

            $this->assertSame(
                $images,
                $seed['properties'][$index]['images'],
                'Images properti ke-'.($index + 1).' harus sama dengan data.js.'
            );
        }
    }

    /**
     * Berkas frontend yang dicek untuk klaim/angka karangan.
     *
     * @return array<string, string>
     */
    private function frontendFiles(): array
    {
        return [
            'index.html' => (string) file_get_contents(public_path('index.html')),
            'login.html' => (string) file_get_contents(public_path('login.html')),
            'role.html' => (string) file_get_contents(public_path('role.html')),
            'js/pages/home.js' => (string) file_get_contents(public_path('js/pages/home.js')),
            'js/data.js' => (string) file_get_contents(public_path('js/data.js')),
        ];
    }

    public function test_homepage_stat_slots_stay_placeholder_when_api_fails(): void
    {
        $files = $this->frontendFiles();
        $index = $files['index.html'];
        $homeJs = $files['js/pages/home.js'];

        // Slot angka beranda berdefault "—" — tidak ada angka ketik di HTML.
        $slots = [
            'statKos', 'statCampus', 'statRating', 'statRooms',
            'statTotalRooms', 'statOcc',
        ];
        foreach ($slots as $slot) {
            $this->assertStringContainsString(
                'id="'.$slot.'">—<',
                $index,
                "Slot {$slot} harus placeholder \"—\" sampai API menjawab."
            );
        }

        // Bila API gagal/tidak tersedia, home.js berhenti tanpa mengisi apa pun.
        $this->assertStringContainsString('if (!d) return;', $homeJs);
        $this->assertStringContainsString('/api/home-stats', $homeJs);

        // Tidak ada fallback angka lokal di skrip beranda.
        $this->assertStringNotContainsString('localStats', $homeJs);
        $this->assertStringNotContainsString('ownerStats', $files['js/data.js']);

        // Tidak ada klaim angka pemasaran di berkas frontend mana pun.
        $banned = ['3.800', '3.241', '8 kampus'];
        foreach ($files as $name => $content) {
            foreach ($banned as $claim) {
                $this->assertStringNotContainsString(
                    $claim,
                    $content,
                    "{$name} masih memuat angka ketik manual: {$claim}"
                );
            }
            $this->assertDoesNotMatchRegularExpression(
                '/ribuan/i',
                $content,
                "{$name} masih memuat klaim \"ribuan\"."
            );
            $this->assertDoesNotMatchRegularExpression(
                '/4,8\s*\/\s*5,0/',
                $content,
                "{$name} masih memuat klaim rating karangan."
            );
        }
    }

    public function test_marketing_claims_describe_the_service_without_rankings(): void
    {
        $files = $this->frontendFiles();

        // Klaim "#1" diganti kalimat peruntukan layanan.
        $this->assertStringContainsString('Marketplace kos untuk Palembang', $files['index.html']);
        $this->assertStringContainsString('Marketplace kos untuk Palembang', $files['login.html']);

        foreach ($files as $name => $content) {
            $this->assertDoesNotMatchRegularExpression(
                '/marketplace kos #1/i',
                $content,
                "{$name} masih memuat klaim peringkat \"#1\"."
            );
            $this->assertDoesNotMatchRegularExpression(
                '/#1 di palembang/i',
                $content,
                "{$name} masih memuat klaim \"#1 di Palembang\"."
            );
        }

        // Jumlah nyata hanya dari API (/api/home-stats), bukan tulisan tangan.
        $this->assertStringContainsString('campusCount', $files['js/pages/home.js']);
        $this->assertStringNotContainsString('D.campuses.length', $files['js/pages/home.js']);
    }

    public function test_hero_search_columns_fit_without_clipping(): void
    {
        $index = (string) file_get_contents(public_path('index.html'));
        $css = (string) file_get_contents(public_path('css/home.css'));

        // Placeholder kolom lokasi & budget tetap lengkap.
        $this->assertStringContainsString('placeholder="Contoh: UNSRI, Ilir Barat, Ampera"', $index);
        $this->assertStringContainsString('placeholder="Maksimum"', $index);
        $this->assertStringContainsString('placeholder="Minimum"', $index);

        // Grid pencarian memakai lebar minimum 0 agar kolom ikut menyusut,
        // bukan meluber memotong isi.
        $this->assertMatchesRegularExpression(
            '/\.search-grid\s*\{[^}]*minmax\(0,\s*2\.3fr\)/',
            $css,
            'Kolom lokasi pada .search-grid harus memakai minmax(0, …).'
        );
        $this->assertMatchesRegularExpression(
            '/\.search-cell input[^{]*\{[^}]*min-width:\s*0/',
            $css,
            'Input .search-cell harus punya min-width: 0.'
        );
        $this->assertMatchesRegularExpression(
            '/\.search-cell \.row input\s*\{[^}]*min-width:\s*0/',
            $css,
            'Input budget (baris .row) harus punya min-width: 0.'
        );

        // Kolom utama hero lebih lebar dari kolom kanan.
        $this->assertMatchesRegularExpression(
            '/\.hero-inner\s*\{[^}]*1\.3fr\s+0\.7fr/',
            $css
        );

        // Font input & placeholder dikecilkan dan tombol tidak wrap,
        // supaya teks "Contoh: UNSRI…" dan "Maksimum" muat penuh.
        $this->assertStringContainsString('font-size: 0.8125rem', $css);
        $this->assertStringContainsString('font-size: 0.75rem', $css);
        $this->assertMatchesRegularExpression(
            '/\.search-submit \.btn\s*\{[^}]*white-space:\s*nowrap/',
            $css
        );
    }

    public function test_fase4_navigation_grid_contrast_and_section_reduction(): void
    {
        $index = (string) file_get_contents(public_path('index.html'));
        $homeCss = (string) file_get_contents(public_path('css/home.css'));
        $componentsCss = (string) file_get_contents(public_path('css/components.css'));
        $homeJs = (string) file_get_contents(public_path('js/pages/home.js'));
        $appJs = (string) file_get_contents(public_path('js/app.js'));

        // Menu horizontal: .main-nav dirender sebagai baris flex di desktop
        // dan beralih ke burger di bawah 900px agar 5 item tidak meluber.
        $this->assertStringContainsString('class="main-nav"', $appJs);
        $this->assertMatchesRegularExpression('/\.main-nav\s*\{[^}]*display:\s*flex/', $componentsCss);
        $this->assertMatchesRegularExpression(
            '/@media \(max-width: 900px\)\s*\{[^}]*\.main-nav\s*\{\s*display:\s*none/s',
            $componentsCss,
            'Burger hanya muncul di bawah 900px; di atas itu nav horizontal.'
        );
        $this->assertDoesNotMatchRegularExpression(
            '/@media \(max-width: 1100px\)/',
            $componentsCss,
            'Breakpoint burger lama (1100px) harus diganti 900px.'
        );
        $this->assertMatchesRegularExpression(
            '/\.main-nav a\s*\{[^}]*white-space:\s*nowrap/s',
            $componentsCss
        );

        // Nama pengguna + chevron disembunyikan di bawah 1200px (avatar saja),
        // sehingga 5 item nav muat pada lebar CSS ±1100px.
        $this->assertMatchesRegularExpression(
            '/@media \(max-width: 1199px\)\s*\{\s*\.user-btn \.hide-mobile,\s*\.user-btn \.icon\s*\{\s*display:\s*none/s',
            $componentsCss,
            'Nama user & chevron harus disembunyikan di bawah 1200px.'
        );

        // Kartu daerah: grid responsif 4 → 3 → 2 kolom.
        $this->assertMatchesRegularExpression(
            '/@media \(max-width: 1080px\)\s*\{\s*\.city-grid\s*\{\s*grid-template-columns:\s*repeat\(3,\s*1fr\)/s',
            $homeCss
        );
        $this->assertMatchesRegularExpression(
            '/@media \(max-width: 900px\)\s*\{\s*\.city-grid\s*\{\s*grid-template-columns:\s*repeat\(2,\s*1fr\)/s',
            $homeCss
        );
        $this->assertMatchesRegularExpression(
            '/@media \(max-width: 560px\)\s*\{[^}]*\.city-grid/s',
            $homeCss
        );

        // Kontras WCAG AA untuk teks di atas gambar kartu daerah dihitung
        // oleh skrip Node (bukan dicocokkan string CSS): baca gradient asli
        // dari home.css, komposit di atas foto putih, target ≥ 4.5:1.
        $contrastScript = dirname(base_path()).'/tools/checks/contrast-city-card.js';
        $this->assertFileExists($contrastScript, 'Skrip contrast-city-card.js harus ada.');

        $output = [];
        $exitCode = 0;
        exec(
            'node '.escapeshellarg($contrastScript).' '.escapeshellarg(public_path('css/home.css')).' 2>&1',
            $output,
            $exitCode
        );
        $report = json_decode(implode("\n", $output), true);

        $this->assertSame(
            0,
            $exitCode,
            'Kontras teks kartu daerah harus ≥ 4.5:1: '.implode("\n", $output)
        );
        $this->assertIsArray($report, 'Skrip kontras harus mengeluarkan JSON valid.');
        $this->assertTrue($report['pass'] ?? false, 'Skrip kontras harus pass.');
        $this->assertGreaterThanOrEqual(
            4.5,
            $report['ratio'] ?? 0,
            'Rasio kontras WCAG AA minimal 4.5:1.'
        );
        $this->assertStringContainsString('180deg', $report['gradient'] ?? '');

        // Section testimoni & app strip dihapus dari homepage (11 → 9 section).
        $this->assertStringNotContainsString('quote-grid', $homeCss);
        $this->assertStringNotContainsString('app-strip', $homeCss);
        $this->assertStringNotContainsString('store-btn', $homeCss);
        $this->assertStringNotContainsString('quote-grid', $index);
        $this->assertStringNotContainsString('app-strip', $index);
        $this->assertStringNotContainsString('statTesti', $homeJs);
        $this->assertStringNotContainsString('statTesti', $index);
    }
}
