{{-- ==========================================================================
     KosKito — Landing page SSR "Kos Dekat UNSRI".
     Dikelola routes/web.php (GET /kos/dekat-unsri). Seluruh daftar kos di
     bawah di-render server dari database: HTML final sudah memuat H1,
     daftar kartu, canonical, dan structured data tanpa bantuan JavaScript.
     ========================================================================== --}}
@php
    $baseUrl = 'http://195.88.211.25/~koskitob';

    $rph = function (int|float $amount): string {
        return 'Rp'.number_format($amount, 0, ',', '.');
    };

    $crumbs = [
        ['name' => 'Beranda', 'item' => $baseUrl.'/'],
        ['name' => 'Kos Dekat UNSRI', 'item' => $canonical],
    ];

    $itemList = [
        '@context' => 'https://schema.org',
        '@type' => 'ItemList',
        'name' => 'Kos Dekat UNSRI Palembang',
        'url' => $canonical,
        'numberOfItems' => $properties->count(),
        'itemListElement' => $properties->values()->map(function ($property, int $index) use ($baseUrl, $rph) {
            $payload = $property->payload ?? [];
            $images = $payload['images'] ?? [];
            $imageUrl = ! empty($images[0]) ? $baseUrl.'/'.$images[0] : null;

            $item = [
                '@type' => 'Product',
                'name' => $property->name,
                'url' => $baseUrl.'/property?id='.$property->id,
                'category' => 'Sewa kos',
                'description' => sprintf(
                    'Kos di %s, %s mulai %s per bulan.',
                    $property->district ?? 'Palembang',
                    $property->city,
                    $rph($property->price)
                ),
                'offers' => [
                    '@type' => 'Offer',
                    'price' => $property->price,
                    'priceCurrency' => 'IDR',
                    'availability' => $property->available_rooms > 0
                        ? 'https://schema.org/InStock'
                        : 'https://schema.org/OutOfStock',
                    'url' => $baseUrl.'/property?id='.$property->id,
                ],
            ];

            if ($imageUrl !== null) {
                $item['image'] = $imageUrl;
            }

            if ($property->reviews > 0) {
                $item['aggregateRating'] = [
                    '@type' => 'AggregateRating',
                    'ratingValue' => $property->rating,
                    'reviewCount' => $property->reviews,
                    'bestRating' => 5,
                ];
            }

            return [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'item' => $item,
            ];
        })->values()->all(),
    ];

    $breadcrumb = [
        '@context' => 'https://schema.org',
        '@type' => 'BreadcrumbList',
        'itemListElement' => array_values(array_map(function (array $crumb, int $index) {
            return [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'name' => $crumb['name'],
                'item' => $crumb['item'],
            ];
        }, $crumbs, array_keys($crumbs))),
    ];

    $minPrice = $properties->min('price');
@endphp

<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kos Dekat UNSRI Palembang — {{ $properties->count() }} Kos Mulai {{ $rph((int) $minPrice) }}/Bulan | KosKito</title>
  <meta name="description" content="Daftar {{ $properties->count() }} kos dekat Universitas Sriwijaya (UNSRI) Palembang: harga mulai {{ $rph((int) $minPrice) }} per bulan, lengkap dengan rating, kamar tersedia, dan foto. Dikelola KosKito.">
  <meta name="theme-color" content="#16A765">
  <link rel="canonical" href="{{ $canonical }}">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='12' fill='%2316A765'/%3E%3Cpath d='M11 19.4 20 11l9 8.4' stroke='%23fff' stroke-width='2.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M13.6 18.6V27a1.4 1.4 0 0 0 1.4 1.4h3.1v-4.6h3.8v4.6h3.1A1.4 1.4 0 0 0 26.4 27v-8.4' stroke='%23fff' stroke-width='2.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='28.6' cy='12.4' r='3.4' fill='%23F5B942'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/tokens.css">
  <link rel="stylesheet" href="/css/components.css">
  <link rel="stylesheet" href="/css/search.css">
  <script type="application/ld+json">{!! json_encode($breadcrumb, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
  <script type="application/ld+json">{!! json_encode($itemList, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
</head>
<body data-nav="search">

  <div data-site-header></div>

  <main>
    <section class="section-sm">
      <div class="container">
        <nav class="breadcrumbs xs muted mb-4" aria-label="Breadcrumb">
          <a href="/">Beranda</a> <span aria-hidden="true">›</span> <span>Kos Dekat UNSRI</span>
        </nav>

        <div class="sec-head">
          <div>
            <span class="eyebrow">Kampus</span>
            <h1>Kos Dekat UNSRI</h1>
            <p>{{ $properties->count() }} kos di sekitar Universitas Sriwijaya — diurutkan dari rating tertinggi. Harga mulai {{ $rph((int) $minPrice) }} per bulan.</p>
          </div>
          <a class="sec-more" href="/search.html?campus=unsri">Lihat semua di pencarian <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12h15"/><path d="m13.5 6 6 6-6 6"/></svg></a>
        </div>

        <div class="grid grid-4">
          @forelse ($properties as $property)
            @php
                $payload = $property->payload ?? [];
                $images = $payload['images'] ?? [];
                $photo = ! empty($images[0]) ? '/'.$images[0] : '/images/city-palembang.jpg';
                $link = '/property?id='.$property->id;
                $left = (int) $property->available_rooms;
                $total = (int) $property->total_rooms;
            @endphp
            <article class="prop-card">
              <div class="prop-media">
                <a href="{{ $link }}" tabindex="-1" aria-hidden="true">
                  <img src="{{ $photo }}" alt="{{ $property->name }}" loading="lazy" decoding="async">
                </a>
                <span class="badge badge-green">Dekat Kampus</span>
                <span class="prop-count">{{ count($images) }} foto</span>
              </div>
              <div class="prop-body">
                <div class="prop-top">
                  <span class="prop-cat">Kos</span>
                  @if ($property->reviews > 0)
                    <span class="rating">★ {{ number_format($property->rating, 1, ',', '.') }} <span class="rating-count">({{ number_format($property->reviews) }})</span></span>
                  @endif
                </div>
                <a href="{{ $link }}"><h3 class="prop-name clamp-2">{{ $property->name }}</h3></a>
                <p class="prop-loc">📍 {{ $property->district ?? 'Palembang' }}, {{ $property->city }}</p>
                <div class="prop-foot">
                  <div>
                    <span class="label">Mulai dari</span><br>
                    <span class="price price-lg">{{ $rph($property->price) }} <span class="per">/ bulan</span></span>
                  </div>
                  <div style="text-align:right">
                    @if ($left <= 0)
                      <span class="availability avail-none">Penuh</span>
                    @elseif ($left <= 2)
                      <span class="availability avail-low">Sisa {{ $left }} kamar</span>
                    @else
                      <span class="availability avail-ok">{{ $left }} dari {{ $total }} kamar tersedia</span>
                    @endif
                  </div>
                </div>
              </div>
            </article>
          @empty
            <p class="muted">Belum ada kos terdaftar untuk kampus ini.</p>
          @endforelse
        </div>

        <div class="mt-6">
          <a class="btn btn-primary" href="/search.html?campus=unsri">Cari kos dekat UNSRI di pencarian</a>
          <a class="btn btn-outline" href="/">Kembali ke beranda</a>
        </div>
      </div>
    </section>
  </main>

  <div data-site-footer></div>
  <div data-bottom-nav="search"></div>

  <script src="/js/data.js"></script>
  <script src="/js/app.js"></script>
</body>
</html>
