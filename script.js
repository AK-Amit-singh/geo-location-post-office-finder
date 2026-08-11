// -----------------------------------------
// DOM Elements
// -----------------------------------------

const getStartedBtn = document.getElementById("get-started-btn");

const welcomeSection = document.getElementById("welcome-section");
const infoSection = document.getElementById("info-section");

const errorElement = document.getElementById("error");
const postError = document.getElementById("post-error");

const ipAddress = document.getElementById("ip-address");

const cityElement = document.getElementById("city");
const regionElement = document.getElementById("region");
const countryElement = document.getElementById("country");
const postalElement = document.getElementById("postal");

const latitudeElement = document.getElementById("latitude");
const longitudeElement = document.getElementById("longitude");

const organizationElement = document.getElementById("organization");

const timezoneElement = document.getElementById("timezone");
const currentTimeElement = document.getElementById("current-time");

const mapElement = document.getElementById("map");

const searchInput = document.getElementById("search");
const postOfficesElement = document.getElementById("post-offices");


// -----------------------------------------
// Global Variables
// -----------------------------------------

let userIP = "";
let userData = {};
let postOffices = [];


// -----------------------------------------
// Step 1: Get User IP Address
// -----------------------------------------

async function getUserIP() {

  try {

    const response = await fetch("https://api.ipify.org?format=json");

    if (!response.ok) {
      throw new Error("Unable to get IP address");
    }

    const data = await response.json();

    userIP = data.ip;

    console.log("User IP:", userIP);

    return userIP;

  } catch (error) {

    console.error(error);

    errorElement.textContent =
      "Unable to retrieve your IP address.";

    return null;
  }
}


// -----------------------------------------
// Step 2: Get User Information
// -----------------------------------------

async function getUserInformation() {

  try {

    // If IP is not available, get it first
    if (!userIP) {
      userIP = await getUserIP();
    }

    if (!userIP) {
      throw new Error("IP address not available");
    }


    // Required by the evaluation criteria
    const response = await fetch(
      `https://ipinfo.io/${userIP}/geo`
    );


    if (!response.ok) {
      throw new Error("Unable to retrieve location information");
    }


    const data = await response.json();

    userData = data;

    console.log("User Information:", data);


    displayUserInformation(data);


    // Get post offices
    if (data.postal) {
      await getPostOffices(data.postal);
    }

  } catch (error) {

    console.error(error);

    errorElement.textContent =
      "Unable to retrieve your location information.";

  }
}


// -----------------------------------------
// Step 3: Display User Information
// -----------------------------------------

function displayUserInformation(data) {

  ipAddress.textContent = `IP: ${data.ip || "N/A"}`;

  cityElement.textContent = data.city || "N/A";

  regionElement.textContent = data.region || "N/A";

  countryElement.textContent = data.country || "N/A";

  postalElement.textContent = data.postal || "N/A";

  organizationElement.textContent =
    data.org || "N/A";


  // ipinfo returns:
  // loc: "latitude,longitude"

  if (data.loc) {

    const [latitude, longitude] =
      data.loc.split(",");

    latitudeElement.textContent = latitude;

    longitudeElement.textContent = longitude;


    // -----------------------------------------
    // Step 4: Google Maps
    // -----------------------------------------

    mapElement.src =
      `https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`;
  }


  // -----------------------------------------
  // Step 5: Timezone
  // -----------------------------------------

  if (data.timezone) {

    timezoneElement.textContent =
      data.timezone;

    displayCurrentTime(data.timezone);
  }


  // Show main section

  welcomeSection.classList.add("hidden");

  infoSection.classList.remove("hidden");
}


// -----------------------------------------
// Step 6: Display Current Time
// -----------------------------------------

function displayCurrentTime(timezone) {

  try {

    const now = new Date();

    const formattedTime =
      new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,

        dateStyle: "medium",

        timeStyle: "medium"
      }).format(now);

    currentTimeElement.textContent =
      formattedTime;

  } catch (error) {

    currentTimeElement.textContent =
      "Unable to get current time";
  }
}


// -----------------------------------------
// Step 7: Get Post Offices
// -----------------------------------------

async function getPostOffices(pincode) {

  try {

    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pincode}`
    );


    if (!response.ok) {
      throw new Error(
        "Unable to retrieve post offices"
      );
    }


    const data = await response.json();


    if (
      !data ||
      !data[0] ||
      data[0].Status !== "Success"
    ) {

      throw new Error(
        "No post offices found"
      );
    }


    postOffices =
      data[0].PostOffice || [];


    displayPostOffices(postOffices);

  } catch (error) {

    console.error(error);

    postError.textContent =
      "Unable to retrieve post office information.";
  }
}


// -----------------------------------------
// Step 8: Display Post Offices
// -----------------------------------------

function displayPostOffices(offices) {

  postOfficesElement.innerHTML = "";


  if (offices.length === 0) {

    postOfficesElement.innerHTML =
      "<p>No post offices found.</p>";

    return;
  }


  offices.forEach((office) => {

    const card =
      document.createElement("div");

    card.className = "post-card";


    card.innerHTML = `
      <h3>${office.Name || "N/A"}</h3>

      <p>
        <strong>Branch Type:</strong>
        ${office.BranchType || "N/A"}
      </p>

      <p>
        <strong>Delivery Status:</strong>
        ${office.DeliveryStatus || "N/A"}
      </p>

      <p>
        <strong>District:</strong>
        ${office.District || "N/A"}
      </p>

      <p>
        <strong>Division:</strong>
        ${office.Division || "N/A"}
      </p>

      <p>
        <strong>Region:</strong>
        ${office.Region || "N/A"}
      </p>

      <p>
        <strong>State:</strong>
        ${office.State || "N/A"}
      </p>

      <p>
        <strong>Pincode:</strong>
        ${office.Pincode || "N/A"}
      </p>
    `;


    postOfficesElement.appendChild(card);

  });
}


// -----------------------------------------
// Step 9: Search Post Offices
// -----------------------------------------

searchInput.addEventListener(
  "input",
  function () {

    const searchValue =
      searchInput.value
        .toLowerCase()
        .trim();


    const filteredOffices =
      postOffices.filter((office) => {

        const name =
          (office.Name || "")
            .toLowerCase();

        const branchType =
          (office.BranchType || "")
            .toLowerCase();


        return (
          name.includes(searchValue) ||
          branchType.includes(searchValue)
        );

      });


    displayPostOffices(filteredOffices);
  }
);


// -----------------------------------------
// Button Click
// -----------------------------------------

getStartedBtn.addEventListener(
  "click",
  async function () {

    errorElement.textContent = "";

    await getUserInformation();

  }
);


// -----------------------------------------
// Get IP When Page Loads
// -----------------------------------------

document.addEventListener(
  "DOMContentLoaded",
  async function () {

    await getUserIP();

  }
);