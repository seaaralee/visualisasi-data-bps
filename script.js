const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const C = { muda: css("--muda"), prod: css("--prod"), tua: css("--tua"), laki: css("--laki"), perempuan: css("--perempuan"), ink: css("--ink"), muted: css("--muted"), line: css("--line") };
const fmt = v => v.toLocaleString("id-ID", { maximumFractionDigits: 1 });
const fmtJt = v => (v / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 });
const sum = (a, i, j) => a.slice(i, j).reduce((x, y) => x + y, 0);

Chart.defaults.font.family = '"Figtree", system-ui, sans-serif';
Chart.defaults.font.size = 12;
Chart.defaults.color = C.muted;
Chart.defaults.borderColor = C.line;
Chart.defaults.plugins.tooltip.backgroundColor = C.ink;
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

const opsi = { responsive: true, maintainAspectRatio: false };
const judulSumbu = t => ({ display: true, text: t, color: C.muted, font: { weight: 600 } });

// Turunan data
const muda = sum(total, 0, 3), produktif = sum(total, 3, 13), lansia = sum(total, 13, 16);
const L = sum(laki, 0, 16), P = sum(perempuan, 0, 16), T = L + P;
const warnaBatang = kelompokUmur.map((_, i) => (i < 3 ? C.muda : i < 13 ? C.prod : C.tua));

// Bar
new Chart(bar, { type: "bar",
  data: { labels: kelompokUmur, datasets: [{ label: "Penduduk (ribu jiwa)", data: total, backgroundColor: warnaBatang, borderRadius: 4, maxBarThickness: 40 }] },
  options: { ...opsi, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${fmt(c.parsed.y)} ribu jiwa` } } },
    scales: { x: { grid: { display: false }, title: judulSumbu("Kelompok umur (tahun)") },
      y: { beginAtZero: true, title: judulSumbu("Ribu jiwa"), ticks: { callback: v => fmt(v) } } } } });

// Line
new Chart(line, { type: "line",
  data: { labels: kelompokUmur, datasets: [
    { label: "Laki-laki", data: laki, borderColor: C.laki, backgroundColor: C.laki, tension: .3, pointRadius: 3, borderWidth: 2.5 },
    { label: "Perempuan", data: perempuan, borderColor: C.perempuan, backgroundColor: C.perempuan, tension: .3, pointRadius: 3, borderWidth: 2.5 } ] },
  options: { ...opsi, interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y)} ribu` } } },
    scales: { x: { grid: { display: false }, title: judulSumbu("Kelompok umur (tahun)"), ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } },
      y: { title: judulSumbu("Ribu jiwa"), ticks: { callback: v => fmt(v) } } } } });

// Pie
new Chart(pie, { type: "pie",
  data: { labels: ["Usia 0–14", "Usia 15–64 (produktif)", "Usia 65+"],
    datasets: [{ data: [muda, produktif, lansia], backgroundColor: [C.muda, C.prod, C.tua], borderColor: "#fbfdfd", borderWidth: 3 }] },
  options: { ...opsi, plugins: { legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } },
    tooltip: { callbacks: { label: c => `${c.label}: ${fmtJt(c.parsed)} juta jiwa (${fmt(c.parsed / T * 100)}%)` } } } } });

// Angka ringkas
kpi1.textContent = fmtJt(T);
kpi2.textContent = fmt(L / P * 100);
kpi3.textContent = fmt((muda + lansia) / produktif * 100);

// Temuan per grafik (dihitung dari data)
const iMax = total.indexOf(Math.max(...total));
i1.innerHTML = `Kelompok umur <b>${kelompokUmur[iMax]} tahun</b> paling banyak dengan ${fmt(total[iMax])} ribu jiwa. Jumlah penduduk menyusut tajam setelah usia 50–54.`;
const iP = laki.findIndex((v, i) => perempuan[i] > v);
i2.innerHTML = `Laki-laki lebih banyak di semua kelompok umur sampai usia ${kelompokUmur[iP - 1]}. Mulai <b>${kelompokUmur[iP]} tahun</b>, perempuan lebih banyak.`;
i3.innerHTML = `<b>${fmt(produktif / T * 100)}%</b> penduduk berusia produktif (15–64). Anak 0–14 sebesar ${fmt(muda / T * 100)}% dan lansia 65+ sebesar ${fmt(lansia / T * 100)}%.`;
