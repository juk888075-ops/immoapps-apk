import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView, Linking, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';

// 1. On déclare la source locale ici
const MaVideoLocale = require('../assets/videos/presentation.mp4');

const DetailsScreen = () => {
  const router = useRouter();
  const { titre, prix, quartier, service, utilisateur, typeBien } = useLocalSearchParams();
  
  // État pour le chargement
  const [loading, setLoading] = useState(true);

  const contacterAgent = () => {
    const numero = "+237693685540"; 
    const message = `Bonjour, je suis ${utilisateur}. Je viens de voir la vidéo pour : ${titre} à ${quartier}. Je souhaite avoir plus d'informations.`;
    const url = `whatsapp://send?phone=${numero}&text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* ZONE VIDÉO LOCALE */}
        <View style={styles.videoBox}>
          {loading && (
            <ActivityIndicator size="large" color="#0a5d68" style={styles.loader} />
          )}
          <Video
            source={MaVideoLocale} // 2. On utilise la variable locale ici
            style={styles.video}
            useNativeControls
            resizeMode={ResizeMode.COVER}
            isLooping
            shouldPlay
            onLoad={() => setLoading(false)} // En local, c'est quasi instantané
          />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.priceTag}>{prix}</Text>
          <Text style={styles.mainTitle}>{titre} - {typeBien || service}</Text>
          <Text style={styles.locationText}>📍 Localisation : {quartier}</Text>

          <View style={styles.separator} />

          <Text style={styles.subTitle}>Présentation Vidéo</Text>
          <Text style={styles.description}>
            Regardez la vidéo ci-dessus pour découvrir les détails du bien. 
            C'est une opportunité exclusive sélectionnée pour vous, {utilisateur}.
          </Text>

          <TouchableOpacity style={styles.btnWhatsapp} onPress={contacterAgent}>
            <Text style={styles.btnText}>Discuter sur WhatsApp 🟢</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.btnRetour}>
            <Text style={styles.btnRetourText}>← Retour aux annonces</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  videoBox: { width: '100%', height: 300, justifyContent: 'center', backgroundColor: '#000' },
  video: { width: '100%', height: 300 },
  loader: { position: 'absolute', alignSelf: 'center', zIndex: 1 },
  infoCard: { 
    padding: 25, 
    backgroundColor: '#FFF', 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    minHeight: 500 
  },
  priceTag: { fontSize: 26, fontWeight: 'bold', color: '#e67e22', marginBottom: 5 },
  mainTitle: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50' },
  locationText: { fontSize: 16, color: '#7f8c8d', marginTop: 8 },
  separator: { height: 1, backgroundColor: '#eee', marginVertical: 20 },
  subTitle: { fontSize: 18, fontWeight: 'bold', color: '#0a5d68', marginBottom: 10 },
  description: { fontSize: 15, color: '#555', lineHeight: 24 },
  btnWhatsapp: { backgroundColor: '#25D366', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 30 },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  btnRetour: { marginTop: 25, alignItems: 'center' },
  btnRetourText: { color: '#95a5a6', fontWeight: '600', textDecorationLine: 'underline' }
});

export default DetailsScreen;