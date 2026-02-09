// Native fetch is used

const BASE_URL = "http://localhost:4000/api";

const runTests = async () => {
  console.log("--- Güvenlik Doğrulama Testleri ---");

  // 1. Proje Listeleme (Yetkisiz Erişim Testi)
  try {
    const res = await fetch(`${BASE_URL}/projects`);
    if (res.status === 401) {
      console.log("✅ [PASS] Yetkisiz erişim engellendi (401).");
    } else {
      console.log(
        `❌ [FAIL] Yetkisiz erişim testi başarısız oldu. Status: ${res.status}`,
      );
    }
  } catch (error) {
    console.log(`❌ [FAIL] Bağlantı hatası: ${error.message}`);
  }

  // 2. Login (Yanlış Şifre)
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@test.com",
        password: "wrongpassword",
      }),
    });
    if (res.status === 401) {
      console.log("✅ [PASS] Yanlış şifre ile giriş engellendi (401).");
    } else {
      console.log(
        `❌ [FAIL] Yanlış şifre testi başarısız. Status: ${res.status}`,
      );
    }
  } catch (error) {
    console.log(`❌ [FAIL] Bağlantı hatası: ${error}`);
  }

  // 3. Login (Doğru Şifre)
  let token = null;
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@test.com", password: "admin123" }),
    });
    if (res.status === 200) {
      const data = await res.json();
      token = data.token;
      console.log("✅ [PASS] Giriş başarılı (200).");
      if (token && token.split(".").length === 3) {
        console.log("✅ [PASS] Geçerli JWT formatı algılandı.");
      } else {
        console.log("❌ [FAIL] Geçersiz token formatı.");
      }
    } else {
      console.log(`❌ [FAIL] Giriş başarısız. Status: ${res.status}`);
    }
  } catch (error) {
    console.log(`❌ [FAIL] Bağlantı hatası: ${error.message}`);
  }

  // 4. Proje Listeleme (Yetkili Erişim)
  if (token) {
    try {
      const res = await fetch(`${BASE_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 200) {
        console.log("✅ [PASS] Yetkili ile proje listeleme başarılı (200).");
      } else {
        console.log(
          `❌ [FAIL] Yetkili erişim başarısız. Status: ${res.status}`,
        );
      }
    } catch (error) {
      console.log(`❌ [FAIL] Bağlantı hatası: ${error.message}`);
    }
  } else {
    console.log(
      "⚠️ [SKIP] Token alınamadığı için yetkili erişim testi atlandı.",
    );
  }

  console.log("--- Testler Tamamlandı ---");
};

runTests();
