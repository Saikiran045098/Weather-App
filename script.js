const cityinput = document.querySelector(".city-input");
const searchbutton = document.querySelector(".search-btn");
const locationbutton = document.querySelector(".location-btn");
const currentweatherDiv = document.querySelector(".current-weather")
const weathercardSDiv = document.querySelector(".Weather-cards")

const API_KEY = "8afa574ea3e0c01fa882f674b4c76c98"; //API key for weather API

 const createweatherCard = (cityName, weatherItem, index) => {
     if(index === 0){ //Html for the main cars
    return `<div class="details">
                 <h2>${cityName} (${weatherItem.dt_txt.split(" ")[0]})</h2>
                 <h4>Temperature: ${(weatherItem.main.temp - 273.15).toFixed(2)}°C</h4>
                <h4>Wind : ${weatherItem.wind.speed} M/S</h4>
                <h4>Humidity : ${weatherItem.main.humidity}%</h4>
          </div>
          <div class="icon">
            <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@2x.png" alt="weather-icon"/>
            <h4>${weatherItem.weather[0].description}</h4>
          </div>`;
    } else {      //html for the other five forecast card */
    return `<li class="card">
               <h3>(${weatherItem.dt_txt.split(" ")[0]})</h3>
               <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@2x.png" alt="weather-icon"/>
               <h4>Temp : ${(weatherItem.main.temp - 273.15).toFixed(2)}°C</h4>
               <h4>Wind : ${weatherItem.wind.speed} M/S</h4>
               <h4>Humidity : ${weatherItem.main.humidity}%</h4>
            </li>
`}
 }
const getWeatherDetails =(cityName,lat,lon) => {
    const WEATHER_API_URL =`http://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    
    fetch(WEATHER_API_URL).then(res => res.json()).then(data => {
        

        //filter the forecast to get only one forecast per day
        const uniqueForecastDays = [];
        const fiveDaysForecast = data.list.filter(forecast => {
        const forecastDate = new Date(forecast.dt_txt).getDate();
        if(!uniqueForecastDays.includes(forecastDate)){
            return uniqueForecastDays.push(forecastDate)
        }

        });
        //clearing previous weather data
        cityinput.value = "";
        currentweatherDiv.innerHTML = "";
        weathercardSDiv.innerHTML = "";

          //creating weather cards and adding them to the DOM
        fiveDaysForecast.forEach((weatherItem, index) => {
            if(index === 0){
            
                currentweatherDiv.insertAdjacentHTML("beforeend", createweatherCard(cityName, weatherItem, index));

            }else{

            weathercardSDiv.insertAdjacentHTML("beforeend", createweatherCard(cityName,weatherItem,index));
            }

        });

    }).catch(() => {
    alert("An error occurred while fetching the forecast!")
   });
}

const getcityCoordinates=() =>{
    const cityName=cityinput.value.trim();//we get user input as city name and remove spaces
    if(!cityName) return;//return nothing if city name is not eneterd anything
   
    console.log(cityName)//for checking in console

   const GEOCODING_API_URL = `http://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`;

   fetch(GEOCODING_API_URL).then(res => res.json()).then(data => {
   
    if(!data.length) return alert(`No Coordinates found for ${cityName}`);
    const {name, lat,lon} = data[0]
    getWeatherDetails(name,lat,lon);
   }).catch(() => {
    alert("An error occurred while fetching the coordinates")
   });
}
const getUserCoordinates = () => {
    navigator.geolocation.getCurrentPosition(
        position => {
            const {latitude, longitude} = position.coords
            const REVERSE_GEOCODING_URL =`http://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`
            
            //Get city name from coordinates using reverse geocoding API
            fetch(REVERSE_GEOCODING_URL).then(res => res.json()).then(data => {
           
            const { name } = data[0]
            getWeatherDetails(name,latitude,longitude);
             
         }).catch(() => {
             alert("An error occurred while fetching the city!")
   });
        
        
        },
        error => {
           if(error.code === error.PERMISSION_DENIED){
            alert("Geolocation request denied . please reset location permissions to grant access again.")
           }
        }
    );
}
locationbutton.addEventListener("click",getUserCoordinates)
searchbutton.addEventListener("click",getcityCoordinates)
cityinput.addEventListener("keyup", e => e.key === "Enter"  && getcityCoordinates())

