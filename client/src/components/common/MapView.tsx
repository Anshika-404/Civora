import { useEffect, useState } from "react";
import { useMap } from "react-leaflet";
import { LocateFixed } from "lucide-react";
import L from "leaflet";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function LocationButton({
  onLocationFound,
}: {
  onLocationFound: (location: [number, number]) => void;
}) {
  const map = useMap();
  const [loading, setLoading] = useState(false);
  const [currentPosition, setCurrentPosition] =
    useState<[number, number] | null>(null);

  const findMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        const location: [number, number] = [latitude, longitude];

        setCurrentPosition(location);
        onLocationFound(location);
        map.flyTo(location, 15);

        setLoading(false);
      },
      (error) => {
        console.error("Location error:", error.message);
        alert("Unable to access your location. Please check browser permissions.");
        setLoading(false);
      }
    );
  };

  return (
    <>
      <button
        onClick={findMyLocation}
        disabled={loading}
        className="absolute right-4 top-4 z-[1000] flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-emerald-800 shadow-md transition hover:bg-emerald-50 disabled:opacity-60"
      >
        <LocateFixed size={18} />
        {loading ? "Finding..." : "Find My Location"}
      </button>

      {currentPosition && (
        <Marker
          position={currentPosition}
          icon={userLocationIcon}
          zIndexOffset={1000}
        >
          <Popup>
            <strong>Your Current Location</strong>
          </Popup>
        </Marker>
      )}
    </>
  );
}

const userLocationIcon = L.divIcon({
  className: "custom-map-icon",
  html: `
    <div style="
      width: 42px;
      height: 42px;
      background: #2563EB;
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 3px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        width: 13px;
        height: 13px;
        background: white;
        border-radius: 50%;
      "></div>
    </div>
  `,
  iconSize: [42, 42],
  iconAnchor: [21, 42],
  popupAnchor: [0, -42],
});

const complaintIcon = L.divIcon({
  className: "custom-map-icon",
  html: `
    <div style="
      width: 42px;
      height: 42px;
      background: #F97316;
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 3px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 23px;
      font-weight: bold;
    ">
      <span style="transform: rotate(45deg);">!</span>
    </div>
  `,
  iconSize: [42, 42],
  iconAnchor: [-20, 42],
  popupAnchor: [0, -42],
});

const getComplaintIcon = (category: string) => {
  const colors: Record<string, string> = {
    Road: "#F97316",
    Electricity: "#EAB308",
    Water: "#3B82F6",
    Garbage: "#16A34A",
  };

  const color = colors[category] || "#64748B";

  return L.divIcon({
    className: "custom-map-icon",
    html: `
      <div style="
        width: 42px;
        height: 42px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 3px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 23px;
        font-weight: bold;
      ">
        <span style="transform: rotate(45deg);">!</span>
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [-20, 42],
    popupAnchor: [0, -42],
  });
};

interface Complaint {
  _id: string;
  title: string;
  description: string;
  category: string;
  location: {
    coordinates: [number, number];
  };
}

function MapView() {
  const position: [number, number] = [23.1815, 79.9864];
  const [userLocation, setUserLocation] =
    useState<[number, number] | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    if (!userLocation) return;

    const fetchNearbyComplaints = async () => {
      try {
        const [latitude, longitude] = userLocation;

        const response = await fetch(
          `http://localhost:5000/complaints/nearby?longitude=${longitude}&latitude=${latitude}&maxDistance=5000`
        );

        const result = await response.json();

        console.log("Nearby complaints:", result.data);

        result.data.forEach((complaint: Complaint) => {
          console.log(
            complaint.title,
            complaint.location.coordinates
          );
        });

        setComplaints(result.data);
      } catch (error) {
        console.error("Failed to fetch complaints:", error);
      }
    };

    fetchNearbyComplaints();
  }, [userLocation]);

  return (
    <section className="bg-[#F8FAF7] px-6 py-20">
      <div className="mx-auto max-w-6xl">

        {/* Section Heading */}
        <div className="mb-10 text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
            Explore Your Neighbourhood
          </span>

          <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
            Issues Around You
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-500">
            Discover civic issues in your neighbourhood and see
            what's happening around your community.
          </p>
        </div>

        {/* Map Card */}
        <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white p-3 shadow-xl shadow-emerald-900/5">

          <div className="relative h-[350px] overflow-hidden rounded-2xl md:h-[450px]">
            <MapContainer
              center={position}
              zoom={13}
              scrollWheelZoom={false}
              className="h-full w-full"
            >

              <LocationButton onLocationFound={setUserLocation} />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {complaints.map((complaint) => (
                <Marker
                  key={complaint._id}
                  position={[
                    complaint.location.coordinates[1],
                    complaint.location.coordinates[0],
                  ]}
                  icon={getComplaintIcon(complaint.category)}
                  zIndexOffset={500}
                >
                  <Popup>
                    <div>
                      <h3 className="font-bold">{complaint.title}</h3>

                      <p>{complaint.description}</p>

                      <p className="mt-2 text-sm text-emerald-700">
                        Category: {complaint.category}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))
              }
            </MapContainer>
             
             // Map Legend
            <div className="absolute bottom-5 left-5 z-[1000] rounded-2xl border border-emerald-100 bg-white p-4 shadow-lg">

              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Map Legend
              </p>

              <div className="flex items-center gap-3">
                <span className="h-3.5 w-3.5 rounded-full bg-blue-600"></span>
                <span className="text-sm font-medium text-slate-700">
                  Your Location
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="h-3.5 w-3.5 rounded-full bg-orange-500"></span>
                <span className="text-sm font-medium text-slate-700">
                  Road
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="h-3.5 w-3.5 rounded-full bg-yellow-500"></span>
                <span className="text-sm font-medium text-slate-700">
                  Electricity
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="h-3.5 w-3.5 rounded-full bg-sky-500"></span>
                <span className="text-sm font-medium text-slate-700">
                  Water
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="h-3.5 w-3.5 rounded-full bg-green-600"></span>
                <span className="text-sm font-medium text-slate-700">
                  Garbage
                </span>
              </div>

            </div>

          </div>

        </div>

        {/* Bottom Info */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500">
          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          Community-powered location tracking
        </div>

      </div>
    </section>
  );
}

export default MapView;