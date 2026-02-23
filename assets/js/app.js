const cityName = document.getElementById("cityName");
const countryName = document.getElementById("countryName");
const rozaTime = document.getElementById("rozaTime");
const loadBtn = document.getElementById("loadBtn");

const sehriTimeElem = document.getElementById("sehriTime");
const iftarTimeElem = document.getElementById("iftarTime");
const sehriCountdown = document.getElementById("sehriCountdown");
const iftarCountdown = document.getElementById("iftarCountdown");

let timer;

loadBtn.addEventListener("click", getPrayerTimes);

async function getPrayerTimes() {
  rozaTime.innerHTML = "Loading...";
  const now = new Date();
  const dateStr = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`;

  const res = await fetch(
    `https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${cityName.value}&country=${countryName.value}&method=1`
  );

  const data = await res.json();
  const timings = data.data.timings;

  startCountdown(timings);
}

function format12Hour(time24) {
  let [h, m] = time24.split(":");
  h = parseInt(h);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

function startCountdown(timings) {
  clearInterval(timer);

  timer = setInterval(() => {
    const now = new Date();

    // Sehri and Iftar
    const [fajrH, fajrM] = timings.Fajr.split(":");
    const [maghribH, maghribM] = timings.Maghrib.split(":");
    const [sunriseH, sunriseM] = timings.Sunrise.split(":");

    const fajrTime = new Date();
    fajrTime.setHours(fajrH, fajrM, 0, 0);
    const sunriseTime = new Date();
    sunriseTime.setHours(sunriseH, sunriseM, 0, 0);
    const maghribTime = new Date();
    maghribTime.setHours(maghribH, maghribM, 0, 0);

    // Sehri Countdown
    let diffSehri;
    let sehriMsg = "";
    if (now < fajrTime) {
      diffSehri = fajrTime - now;
      sehriMsg = "Sehri starts in";
    } else if (now >= fajrTime && now < sunriseTime) {
      diffSehri = sunriseTime - now;
      sehriMsg = "Sehri ends in";
    } else {
      diffSehri = 0;
      sehriMsg = "Sehri completed";
    }
    const hLeftS = Math.floor(diffSehri / 3600000);
    const mLeftS = Math.floor((diffSehri / 60000) % 60);
    const sLeftS = Math.floor((diffSehri / 1000) % 60);

    sehriTimeElem.innerText = format12Hour(timings.Fajr);
    sehriCountdown.innerText =
      diffSehri > 0 ? `${sehriMsg}: ${hLeftS}h ${mLeftS}m ${sLeftS}s` : sehriMsg;

    // Iftar Countdown
    let diffIftar;
    let iftarMsg = "";
    if (now < maghribTime) {
      diffIftar = maghribTime - now;
      iftarMsg = "Iftar starts in";
    } else {
      diffIftar = 0;
      iftarMsg = "Iftar completed";
    }
    const hLeftI = Math.floor(diffIftar / 3600000);
    const mLeftI = Math.floor((diffIftar / 60000) % 60);
    const sLeftI = Math.floor((diffIftar / 1000) % 60);

    iftarTimeElem.innerText = format12Hour(timings.Maghrib);
    iftarCountdown.innerText =
      diffIftar > 0 ? `${iftarMsg}: ${hLeftI}h ${mLeftI}m ${sLeftI}s` : iftarMsg;

    // Prayer boxes
    const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    let prayerElements = "";

    for (let i = 0; i < prayers.length; i++) {
      const p = prayers[i];
      const [h, m] = timings[p].split(":");
      const startTime = new Date();
      startTime.setHours(h, m, 0, 0);

      let endTime;
      if (i < prayers.length - 1) {
        const [nh, nm] = timings[prayers[i + 1]].split(":");
        endTime = new Date();
        endTime.setHours(nh, nm, 0, 0);
      } else {
        const [fh, fm] = timings.Fajr.split(":");
        endTime = new Date();
        endTime.setDate(endTime.getDate() + 1);
        endTime.setHours(fh, fm, 0, 0);
      }

      let status = "";
      let diffMs;

      if (now < startTime) {
        status = "upcoming";
        diffMs = startTime - now;
      } else if (now >= startTime && now < endTime) {
        status = "ongoing";
        diffMs = endTime - now;
      } else {
        status = "passed";
        diffMs = 0;
      }

      const hLeft = Math.floor(diffMs / 3600000);
      const mLeft = Math.floor((diffMs / 60000) % 60);
      const sLeft = Math.floor((diffMs / 1000) % 60);

      prayerElements += `
        <div class="card ${status}">
          <h2>${p}</h2>
          <h3>${format12Hour(timings[p])}</h3>
          ${diffMs > 0 ? `<p>${status === "ongoing" ? "Time left" : "Starts in"}: ${hLeft}h ${mLeft}m ${sLeft}s</p>` : `<p>${status}</p>`}
        </div>
      `;
    }

    rozaTime.innerHTML = prayerElements;
    cityName.value = "";
    countryName.value = "";
  }, 1000);
}