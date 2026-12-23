
const kartListesi = document.querySelector(".kart-listesi");

let tumKavramlar = [];
let seciliHafta = "tum";

// Arama alanı
const aramaAlani = document.querySelector("#arama");

// Durum mesajı alanı
const durumAlani = document.createElement("p");
durumAlani.className = "durum-mesaji";
kartListesi.parentNode.insertBefore(durumAlani, kartListesi);

// Hafta filtre butonları
const haftaButonlari = document.querySelectorAll(
    ".hafta-filtreleri button, .arac-cubugu button"
);

// Sayfa açıldığında kavramları yükle
async function kavramlariYukle() {
    durumAlani.textContent = "Kavramlar yükleniyor...";

    try {
        const cevap = await fetch("kavramlar.json");

        if (!cevap.ok) {
            throw new Error("Kavramlar dosyası yüklenemedi.");
        }

        tumKavramlar = await cevap.json();

        filtreleVeCiz();

    } catch (hata) {
        console.error("Yükleme hatası:", hata);
        durumAlani.textContent =
            "Kavramlar yüklenirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
    }
}

// Kavram kartı oluştur
function kartOlustur(kavram) {
    const kart = document.createElement("article");
    kart.className = "kart";

    const baslik = document.createElement("h2");
    baslik.textContent = kavram.terim;

    const ingilizce = document.createElement("span");
    ingilizce.className = "ingilizce";
    ingilizce.textContent = kavram.ingilizce;

    baslik.appendChild(ingilizce);

    const etiket = document.createElement("p");
    etiket.className = "etiket";
    etiket.textContent = "Hafta " + kavram.hafta;

    const tanim = document.createElement("p");
    tanim.textContent = kavram.tanim;

    const ornek = document.createElement("p");
    ornek.className = "ornek";
    ornek.style.display = "none";

    const ornekBaslik = document.createElement("strong");
    ornekBaslik.textContent = "Örnek: ";

    ornek.appendChild(ornekBaslik);
    ornek.appendChild(document.createTextNode(kavram.ornek));

    const ornekButonu = document.createElement("button");
    ornekButonu.textContent = "Örneği göster";
    ornekButonu.className = "ornek-butonu";

    ornekButonu.addEventListener("click", function () {
        if (ornek.style.display === "none") {
            ornek.style.display = "block";
            ornekButonu.textContent = "Örneği gizle";
        } else {
            ornek.style.display = "none";
            ornekButonu.textContent = "Örneği göster";
        }
    });

    kart.appendChild(baslik);
    kart.appendChild(etiket);
    kart.appendChild(tanim);
    kart.appendChild(ornekButonu);
    kart.appendChild(ornek);

    return kart;
}

// Kartları ekrana çiz
function kartlariCiz(liste) {
    kartListesi.replaceChildren();

    if (liste.length === 0) {
        durumAlani.textContent = "Aramanıza uygun kavram yok.";
        return;
    }

    liste.forEach(function (kavram) {
        const kart = kartOlustur(kavram);
        kartListesi.appendChild(kart);
    });

    durumAlani.textContent =
        liste.length + " kavram gösteriliyor.";
}

// Arama ve hafta filtresini birlikte uygula
function filtreleVeCiz() {
    const aramaMetni = aramaAlani.value.toLocaleLowerCase("tr");

    const filtrelenmisKavramlar = tumKavramlar.filter(function (kavram) {
        const terim = kavram.terim.toLocaleLowerCase("tr");
        const tanim = kavram.tanim.toLocaleLowerCase("tr");

        const aramayaUyuyor =
            terim.includes(aramaMetni) ||
            tanim.includes(aramaMetni);

        const haftayaUyuyor =
            seciliHafta === "tum" ||
            kavram.hafta === Number(seciliHafta);

        return aramayaUyuyor && haftayaUyuyor;
    });

    kartlariCiz(filtrelenmisKavramlar);
}

// Arama yapıldığında
aramaAlani.addEventListener("input", filtreleVeCiz);

// Hafta butonlarına tıklanınca
haftaButonlari.forEach(function (buton) {
    buton.addEventListener("click", function () {
        const metin = buton.textContent.trim();
        const haftaEslesmesi = metin.match(/hafta\s*(\d+)/i);

        if (metin.toLocaleLowerCase("tr") === "tümü") {
            seciliHafta = "tum";
        } else if (haftaEslesmesi) {
            seciliHafta = haftaEslesmesi[1];
        } else {
            return;
        }

        haftaButonlari.forEach(function (digerButon) {
            digerButon.classList.remove("secili");
        });

        buton.classList.add("secili");

        filtreleVeCiz();
    });
});

// Kavramları yüklemeyi başlat
kavramlariYukle();
