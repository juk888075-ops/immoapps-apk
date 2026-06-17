import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

const QuartierScreen = () => {
  const router = useRouter();
  const { utilisateur, service, ville } = useLocalSearchParams();

  // Liste complète de tes quartiers
  const quartiers = [
    'Poste centrale', 'Longkak', 'Bastos', 'Messassi', 'Nkozoa', 'Nyom', 
    'Akak', 'Nkometou', 'Mvog Ada', 'Essos', 'Mimboman', 'Nkoabang', 
    'Omnisport', 'Ngousso', 'Fougerolles', 'Tsinga', 'Tsinga village', 
    'Soa', 'Ngoa-Ekele', 'Obili', 'Biyem-Assi', 'Nsimeyon', 'Tam-Tam', 
    'Rond point Express', 'TKC', 'Mendong', 'Simbock', 'Mbalngong', 
    'Nkolso\'o', 'Mbadoumou', 'Bibong-Bidoum', 'Nomayos', 'Mbankomo', 
    'Odza', 'Barrière Ahala', 'Afaneyoa', 'Meyo', 'Nsam', 'Obam', 
    'Obobogo', 'Rond point Damas', 'Petit Génie'
  ];

  const choisirQuartier = (nomQuartier: string) => {
    const serviceString = service?.toString().toUpperCase() || "";

    // 1. CAS SPÉCIFIQUE : FINANCIER
    if (serviceString.includes('FINANCIER')) {
      router.push({
        pathname: '/financement', 
        params: { 
          utilisateur, 
          service, 
          ville, 
          quartier: nomQuartier 
        }
      });
    } 
    // 2. CAS EXPERTS DIRECTS : GÉOMÈTRE / NOTAIRE
    else if (serviceString.includes('GÉOMÈTRE') || serviceString.includes('NOTAIRE')) {
      router.push({
        pathname: '/dashboard',
        params: { 
          utilisateur, 
          service, 
          ville, 
          quartier: nomQuartier,
          typeBien: 'Expertise Technique' 
        }
      });
    } 
    // 3. CAS IMMOBILIER : LOCATION / ACHAT
    else {
      router.push({
        pathname: '/bien',
        params: { 
          utilisateur, 
          service, 
          ville, 
          quartier: nomQuartier 
        }
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.villeTag}>📍 {ville}</Text>
        <Text style={styles.mainInstruction}>Veuillez choisir le quartier svp !</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {quartiers.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.quartierButton} 
              onPress={() => choisirQuartier(item)}
            >
              <Text style={styles.quartierText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F6' },
  header: { 
    marginTop: 50, 
    paddingHorizontal: 20, 
    alignItems: 'center', 
    marginBottom: 20 
  },
  villeTag: { 
    backgroundColor: '#e67e22', 
    color: '#FFF', 
    paddingHorizontal: 15, 
    paddingVertical: 5, 
    borderRadius: 20, 
    fontWeight: 'bold',
    marginBottom: 10
  },
  mainInstruction: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#0a5d68', 
    textAlign: 'center' 
  },
  scrollContainer: { paddingHorizontal: 15, paddingBottom: 40 },
  grid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  quartierButton: {
    backgroundColor: '#FFFFFF',
    width: '48%', 
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  quartierText: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#2c3e50',
    textAlign: 'center'
  },
});

export default QuartierScreen;