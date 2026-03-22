import { theme } from "@/constants/theme";
import { useReports } from "@/context/ReportContext";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

const CATEGORY_COLORS: Record<string, string> = {
  road_damage: "#E8651A",
  sidewalk_damage: "#D84315",
  waste: "#5D4037",
  pollution: "#6A1B9A",
  green_space: "#0D9E4F",
  lighting: "#E8A317",
  traffic_sign: "#C62828",
  sewage_water: "#0288D1",
  infrastructure: "#455A64",
  vandalism: "#AD1457",
  stray_animal: "#8D6E63",
  natural_disaster: "#D32F2F",
  normal: "#8E95A8",
  irrelevant: "#BDBDBD",
};

export default function MapScreen() {
  const { reports } = useReports();
  const [region, setRegion] = useState({
    latitude: 39.9334,
    longitude: 32.8597,
  });

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      const loc = await Location.getCurrentPositionAsync({});
      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    })();
  }, []);

  if (reports.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Ionicons
            name="map-outline"
            size={48}
            color={theme.colors.textTertiary}
          />
        </View>
        <Text style={styles.emptyTitle}>Haritada Bildirim Yok</Text>
        <Text style={styles.emptySubtitle}>
          Bildirim gönderin, burada görünsün
        </Text>
      </View>
    );
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
      <style>body{margin:0;padding:0;}#map{width:100vw;height:100vh;}</style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const map = L.map('map').setView([${region.latitude}, ${region.longitude}], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(map);
        const reports = ${JSON.stringify(reports)};
        const colors = ${JSON.stringify(CATEGORY_COLORS)};
        reports.forEach(r => {
          const color = colors[r.category] || '#8E95A8';
          const icon = L.divIcon({
            html: '<div style="width:14px;height:14px;border-radius:50%;background:'+color+';border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3);"></div>',
            iconSize: [14, 14],
            className: ''
          });
          L.marker([r.latitude, r.longitude], { icon })
            .addTo(map)
            .bindPopup('<b>'+r.categoryLabel+'</b><br>'+r.description);
        });
      <\/script>
    </body>
    </html>
  `;

  return (
    <View style={{ flex: 1 }}>
      <iframe
        srcDoc={html}
        style={{ width: "100%", height: "100%", border: "none" }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: theme.colors.text },
  emptySubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginTop: 6,
  },
});
