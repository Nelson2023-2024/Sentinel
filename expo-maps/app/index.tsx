import React, { useEffect, useState } from "react";
import { StyleSheet, View, ActivityIndicator, Text } from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import * as Location from "expo-location";

// ---------- Types ----------
type ZoneType =
  | "extremely_dangerous"
  | "dangerous"
  | "relatively_unsafe"
  | "accident_zone";

interface Zone {
  id: number;
  type: ZoneType;
  latitude: number;
  longitude: number;
  radius: number;
  title: string;
  description: string;
}

// ---------- Safety zones ----------
const SAFETY_ZONES: Zone[] = [
  {
    id: 1,
    type: "extremely_dangerous",
    latitude: -1.286389,
    longitude: 36.817223,
    radius: 200,
    title: "Armed Robbery Zone",
    description: "Recent armed robbery incidents",
  },
  {
    id: 2,
    type: "dangerous",
    latitude: -1.292066,
    longitude: 36.821946,
    radius: 150,
    title: "Crime Hotspot",
    description: "Multiple crimes reported this week",
  },
  {
    id: 3,
    type: "relatively_unsafe",
    latitude: -1.28,
    longitude: 36.825,
    radius: 180,
    title: "Unsafe Area",
    description: "Crimes reported last month",
  },
  {
    id: 4,
    type: "accident_zone",
    latitude: -1.29,
    longitude: 36.815,
    radius: 100,
    title: "Accident Hotspot",
    description: "Frequent traffic accidents",
  },
  {
    id: 5,
    type: "accident_zone",
    latitude: -1.58,
    longitude: 36.815,
    radius: 10,
    title: "Accident Hotspot",
    description: "Frequent traffic accidents",
  },
];

// ---------- Zone configs ----------
const ZONE_CONFIGS: Record<
  ZoneType,
  { fillColor: string; strokeColor: string; strokeWidth: number; shouldBlink: boolean }
> = {
  extremely_dangerous: {
    fillColor: "rgba(255, 0, 0, 0.3)",
    strokeColor: "#FF0000",
    strokeWidth: 2,
    shouldBlink: true,
  },
  dangerous: {
    fillColor: "rgba(220, 20, 20, 0.25)",
    strokeColor: "#DC1414",
    strokeWidth: 2,
    shouldBlink: false,
  },
  relatively_unsafe: {
    fillColor: "rgba(255, 165, 0, 0.2)",
    strokeColor: "#FFA500",
    strokeWidth: 2,
    shouldBlink: false,
  },
  accident_zone: {
    fillColor: "rgba(139, 69, 19, 0.25)",
    strokeColor: "#8B4513",
    strokeWidth: 2,
    shouldBlink: false,
  },
};

export default function App() {
  const [location, setLocation] = useState<Location.LocationObjectCoords | null>(
    null
  );
  const [blinkingZones, setBlinkingZones] = useState<Record<number, boolean>>({});

  // Request location permission and get current location
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Permission to access location was denied");
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation.coords);
    })();
  }, []);

  // Handle blinking animation for extremely dangerous zones
  useEffect(() => {
    const interval = setInterval(() => {
      setBlinkingZones((prev) => {
        const newState: Record<number, boolean> = {};
        SAFETY_ZONES.forEach((zone) => {
          if (zone.type === "extremely_dangerous") {
            newState[zone.id] = !prev[zone.id];
          }
        });
        return newState;
      });
    }, 800); // Blink every 800ms

    return () => clearInterval(interval);
  }, []);

  if (!location) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const INITIAL_REGION = {
    latitude: location.latitude,
    longitude: location.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  // ---------- Render safety zone circles ----------
  const renderSafetyZone = (zone: Zone) => {
    const config = ZONE_CONFIGS[zone.type];
    const isBlinking = config.shouldBlink && blinkingZones[zone.id];

    return (
      <Circle
        key={zone.id}
        center={{
          latitude: zone.latitude,
          longitude: zone.longitude,
        }}
        radius={zone.radius}
        fillColor={isBlinking ? "rgba(255, 0, 0, 0.6)" : config.fillColor}
        strokeColor={isBlinking ? "#FF0000" : config.strokeColor}
        strokeWidth={isBlinking ? 3 : config.strokeWidth}
      />
    );
  };

  // ---------- Render zone markers ----------
  const renderZoneMarker = (zone: Zone) => {
    let markerColor = "#FF0000";

    if (zone.type === "accident_zone") {
      return (
        <Marker
          key={`marker-${zone.id}`}
          coordinate={{
            latitude: zone.latitude,
            longitude: zone.longitude,
          }}
          title={zone.title}
          description={zone.description}
        >
          <View style={styles.accidentMarker}>
            <View style={styles.accidentIcon}>
              <Text style={styles.accidentText}>🚗💥</Text>
            </View>
          </View>
        </Marker>
      );
    }

    switch (zone.type) {
      case "extremely_dangerous":
        markerColor = "#FF0000";
        break;
      case "dangerous":
        markerColor = "#DC1414";
        break;
      case "relatively_unsafe":
        markerColor = "#FFA500";
        break;
    }

    return (
      <Marker
        key={`marker-${zone.id}`}
        coordinate={{
          latitude: zone.latitude,
          longitude: zone.longitude,
        }}
        title={zone.title}
        description={zone.description}
        pinColor={markerColor}
      />
    );
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={INITIAL_REGION}
        showsUserLocation={true}
        followsUserLocation={true}
        showsMyLocationButton
      >
        {/* Render circles */}
        {SAFETY_ZONES.map(renderSafetyZone)}

        {/* Render markers */}
        {SAFETY_ZONES.map(renderZoneMarker)}
      </MapView>
    </View>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: "100%",
    height: "100%",
  },
  accidentMarker: {
    alignItems: "center",
    justifyContent: "center",
  },
  accidentIcon: {
    backgroundColor: "#8B4513",
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  accidentText: {
    fontSize: 14,
    fontWeight: "bold",
  },
});
