import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

const TypeBienScreen = () => {
  const router = useRouter();
  const { utilisateur, service, ville, quartier } = useLocalSearchParams();

  const types = [
    { id: 'studio', label: 'Un Studio', icon: '🏠' },
    { id: 'appartement', label: 'Un Appartement', icon: '🏢' },
    { id: 'villa', label: 'Une Villa / Duplex', icon: '🏰' },
    { id: 'chambre', label: 'Une Chambre', icon: '🛌' },
    { id: 'terrain', label: 'Un Terrain', icon: '📐' },
    { id: 'bureau', label: 'Un Bureau / Local', icon: '💼' },
  ];

  const gererSelection = (typeSelectionne: string) => {
    // On met tout en minuscule pour comparer facilement
    const label = typeSelectionne.toLowerCase();
    
    // Liste des biens qui ont besoin du choix "Classique / Moderne"
    const aBesoinDeStyle = 
      label.includes('studio') || 
      label.includes('appartement') || 
      label.includes('chambre') || 
      label.includes('bureau');

    if (aBesoinDeStyle) {
      // DIRECTION -> Page Classique/Moderne
      router.push({
        pathname: '/choix-type',
        params: { 
          utilisateur, 
          service, 
          ville, 
          quartier, 
          typeBien: typeSelectionne 
        }
      });
    } else {
      // DIRECTION DIRECTE -> Dashboard (pour Terrain, Villa, etc.)
      router.push({
        pathname: '/dashboard',
        params: { 
          utilisateur, 
          service, 
          ville, 
          quartier, 
          typeBien: typeSelectionne 
        }
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>{quartier} • {ville}</Text>
        <Text style={styles.question}>Quel type de bien recherchez-vous ?</Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {types.map((type) => (
          <TouchableOpacity 
            key={type.id} 
            style={styles.typeButton}
            onPress={() => gererSelection(type.label)} 
          >
            <Text style={styles.iconText}>{type.icon}</Text>
            <Text style={styles.typeText}>{type.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { marginTop: 60, paddingHorizontal: 30, marginBottom: 30 },
  welcome: { fontSize: 14, color: '#7f8c8d', marginBottom: 5, textTransform: 'uppercase' },
  question: { fontSize: 24, fontWeight: 'bold', color: '#0a5d68', lineHeight: 32 },
  grid: { paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  typeButton: {
    backgroundColor: '#fff',
    width: '48%', 
    paddingVertical: 25,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
  },
  iconText: { fontSize: 30, marginBottom: 10 },
  typeText: { fontSize: 14, fontWeight: 'bold', color: '#2c3e50', textAlign: 'center' },
});

export default TypeBienScreen;