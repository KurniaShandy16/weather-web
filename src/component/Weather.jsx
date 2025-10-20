import React, { useEffect, useState, useRef, useCallback } from 'react'
import './Weather.css'
// Import gambar/icon dari folder assets. Vite/bundler akan meng-handle file ini
import searchIcon from '../assets/search.png'
import clearIcon from '../assets/clear.png'
import humidityIcon from '../assets/humidity.png'
import windIcon from '../assets/wind.png'
import cloudIcon from '../assets/cloud.png'
import rainIcon from '../assets/rain.png'
import snowIcon from '../assets/snow.png'
import drizzleIcon from '../assets/drizzle.png'

// Pemetaan kode cuaca dari API OpenWeatherMap ke file icon lokal.
// Menyimpan di level modul (luar dari komponen) membuat objek ini stabil
// sehingga tidak berubah setiap render dan aman untuk digunakan di hook.
const allIcons = {
  '01d': clearIcon,   // clear sky day
  '01n': clearIcon,   // clear sky night
  '02d': cloudIcon,   // few clouds
  '02n': cloudIcon,
  '03d': cloudIcon,   // scattered/overcast clouds
  '03n': cloudIcon,
  '04d': drizzleIcon, // broken clouds / drizzle mapping
  '04n': drizzleIcon,
  '09d': rainIcon,    // shower rain
  '09n': rainIcon,
  '10d': rainIcon,    // rain
  '10n': rainIcon,
  '13d': snowIcon,    // snow
  '13n': snowIcon,
}

const Weather = () => {
  // ref ke elemen input, digunakan untuk membaca value tanpa controlled input
  const inputRef = useRef(null);

  // state untuk menyimpan data cuaca yang diambil dari API.
  // Mulai dengan `null` supaya kita bisa cek apakah data sudah ada.
  const [weatherData, setWeatherData] = useState(null)

  // Fungsi search: memanggil API OpenWeatherMap untuk mendapatkan data cuaca
  // useCallback membuat referensi fungsi stabil sehingga bisa digunakan di useEffect
  const search = useCallback(async (city) => {
    if(city === ''){
      alert('Please enter a city name');
      return
    }

    try {
      // hindari pemanggilan bila input kosong
      if (!city) return;

      // URL API dengan API key yang di-load dari environment variable (Vite)
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`

      const response = await fetch(url)
      const data = await response.json()

      if(!response.ok){
        alert(data.message);
        return
      }

      // untuk debug: lihat data di console
      console.log(data)

      // pilih icon berdasarkan kode yang dikembalikan API, fallback ke clearIcon
      const icon = allIcons[data.weather[0].icon] || clearIcon;

      // simpan potongan data yang diperlukan ke state
      setWeatherData({
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        temp: Math.floor(data.main.temp),
        location: data.name,
        icon: icon,
      })

    } catch (error) {
      // tampilkan error di console; bisa ditingkatkan untuk menampilkan UI error
      setWeatherData(false)
      console.error("Error fetching weather data: ", error)
    }
  }, [])

  // Jalankan pencarian default sekali ketika komponen pertama kali dipasang
  useEffect(() => {
    search('padang')
  }, [search])

  // Siapkan teks aman untuk tampilan sehingga tidak error saat weatherData null
  const tempText = weatherData?.temp ?? '--'
  const locationText = weatherData?.location ?? 'Loading...'
  const mainIcon = weatherData?.icon ?? clearIcon

  // JSX: struktur UI komponen
  return (
    <div className='weather'>
        <div className="search-bar">
            {/* input tidak dikontrol (uncontrolled) — kita baca value lewat ref */}
            <input
              ref={inputRef}
              type="text"
              placeholder='Search'
              // biar user bisa tekan Enter untuk submit
              onKeyDown={(e) => e.key === 'Enter' && search(inputRef.current?.value)}
            />
            {/* ikon yang bisa diklik untuk memicu pencarian */}
            <img src={searchIcon} alt="search" onClick={() => search(inputRef.current?.value)} />
        </div>
        {setWeatherData? <>
        {/* ikon cuaca besar (di tengah) */}
        <img src={mainIcon} className='weather-icon' alt="weather" />

        {/* suhu dan lokasi */}
        <p className='temperature'>{tempText}°C</p>
        <p className='location'>{locationText}</p>

        {/* bagian data tambahan */}
        <div className="weather-data">
          <div className="col">
            <img src={humidityIcon} alt="humidity" />
            <div>
              {/* tampilkan humidity (atau placeholder jika belum tersedia) */}
              <p>{weatherData?.humidity ?? '--'}%</p>
              <p>humidity</p>
            </div>
          </div>
          <div className="col">
            <img src={windIcon} alt="wind" />
            <div>
              {/* tampilkan wind speed (atau placeholder) */}
              <p>{weatherData?.windSpeed ?? '--'}km/h</p>
              <p>Wind Speed</p>
            </div>
          </div>
        </div>
        </>:<></>}

        
    </div>
  )
}

export default Weather