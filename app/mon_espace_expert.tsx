import React, { useState, useCallback } from 'react';
import { 
  StyleSheet, Text, View, SafeAreaView, TouchableOpacity, 
  FlatList, Image, Alert 
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MonEspaceExpert() {
  const router = useRouter();
  const [mesAnnonces, setMesAnnonces] = useState<any[]>([]);
  const [monVendeurId, setMonVendeurId] = useState('');

  // CHARGEMENT PRIVÉ ET SYNCHRO SÉCURITÉ
  useFocusEffect(
    useCallback(() => {
      const chargerMesDonnees = async () => {
        try {
          const stored = await AsyncStorage.getItem('liste_annonces');
          
          // ON SYNCHRONISE ICI : On cherche l'ID de sécurité ou l'ID vendeur
          const idSecurite = await AsyncStorage.getItem('mon_id_expert');
          const idVendeur = await AsyncStorage.getItem('mon_vendeur_id');
          const finalId = idSecurite || idVendeur;

          if (finalId) {
            setMonVendeurId(finalId);
          }

          if (stored && finalId) {
            const data = JSON.parse(stored);
            // On filtre les annonces qui appartiennent à cet ID unique
            const self = data.filter((i: any) => i.vendeurId === finalId);
            setMesAnnonces(self);
          }
        } catch (e) {
          console.error("Erreur espace expert:", e);
        }
      };
      chargerMesDonnees();
    }, [])
  );

  const supprimerUneAnnonce = async (idAnnonce: string) => {
    Alert.alert("Attention", "Voulez-vous supprimer cette publication ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: 'destructive', onPress: async () => {
          const stored = await AsyncStorage.getItem('liste_annonces');
          if (stored) {
            const data = JSON.parse(stored);
            const nouvelleListe = data.filter((i: any) => i.id !== idAnnonce);
            await AsyncStorage.setItem('liste_annonces', JSON.stringify(nouvelleListe));
            setMesAnnonces(mesAnnonces.filter(a => a.id !== idAnnonce));
            Alert.alert("Supprimé", "La publication a été retirée.");
          }
      }}
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER PRIVÉ */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialCommunityIcons name="chevron-left" size={30} color="#0a5d68" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mon Bureau Expert</Text>
        <View style={{ width: 30 }} /> 
      </View>

      {/* --- BANDEAU DE LICENCE --- */}
      <View style={styles.certifBadgeLarge}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
             <MaterialCommunityIcons name="certificate" size={18} color="#b2dfdb" />
             <Text style={styles.certifLabel}> ESPACE CERTIFIÉ IMMOAPPS</Text>
          </View>
          {/* On affiche l'ID de sécurité de l'appareil */}
          <Text style={styles.certifId} numberOfLines={1}>{monVendeurId || 'Chargement...'}</Text>
          <View style={styles.statusBadgeRow}>
             <View style={styles.statusDot} />
             <Text style={styles.certifStatus}>Licence Active • Valide 365j</Text>
          </View>
        </View>
        
        <View style={styles.statBoxLarge}>
          <Text style={styles.statNumberHeader}>{mesAnnonces.length}</Text>
          <Text style={styles.statTextHeader}>ANNONCES{'\n'}PUBLIÉES</Text>
        </View>
      </View>

      {/* --- TABLEAU DE BORD DE PERFORMANCE --- */}
      <View style={styles.performanceDashboard}>
        <View style={styles.perfItem}>
          <MaterialCommunityIcons name="eye" size={20} color="#0a5d68" />
          <Text style={styles.perfNumber}>128</Text>
          <Text style={styles.perfLabel}>Vues</Text>
        </View>
        <View style={styles.perfDivider} />
        <View style={styles.perfItem}>
          <MaterialCommunityIcons name="whatsapp" size={20} color="#25D366" />
          <Text style={styles.perfNumber}>12</Text>
          <Text style={styles.perfLabel}>Contacts</Text>
        </View>
        <View style={styles.perfDivider} />
        <View style={styles.perfItem}>
          <MaterialCommunityIcons name="trending-up" size={20} color="#0a5d68" />
          <Text style={styles.perfNumber}>+15%</Text>
          <Text style={styles.perfLabel}>Croissance</Text>
        </View>
      </View>

      <FlatList
        data={mesAnnonces}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 15 }}
        renderItem={({ item }) => {
          let expertises = [];
          try { expertises = JSON.parse(item.typesExpert); } catch(e) { expertises = []; }
          
          let services = [];
          try { services = JSON.parse(item.servicesSelectionnes); } catch(e) { services = []; }

          return (
            <View style={styles.myCard}>
              <View style={styles.statusBadgePublic}>
                <Text style={styles.statusTextPublic}>EN LIGNE (PUBLIC)</Text>
              </View>
              
              <View style={styles.profileRow}>
                <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.avatar} />
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.cabinetName}>{item.cabinet}</Text>
                  <Text style={styles.idText}>ID Appareil: {monVendeurId.substring(0,12)}...</Text>
                  <Text style={styles.locText}>
                    📍 {item.villeAnnonce}{item.quartier ? ` - ${item.quartier}` : ''}
                  </Text>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 }}>
                    {expertises.map((spe: string, index: number) => (
                      <View key={index} style={styles.expertBadge}>
                        <Text style={styles.expertBadgeText}>{spe}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.actionsRow}>
                <TouchableOpacity style={[styles.actionBtn, { borderColor: '#0a5d68' }]} onPress={() => router.push('/poster_expert')}>
                  <MaterialCommunityIcons name="pencil" size={18} color="#0a5d68" />
                  <Text style={[styles.actionText, { color: '#0a5d68' }]}>Mettre à jour</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionBtn, { borderColor: '#ef4444' }]} onPress={() => supprimerUneAnnonce(item.id)}>
                  <MaterialCommunityIcons name="trash-can" size={18} color="#ef4444" />
                  <Text style={[styles.actionText, { color: '#ef4444' }]}>Retirer</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Votre bureau est vide pour le moment.</Text>
            <TouchableOpacity style={styles.createBtn} onPress={() => router.push('/poster_expert')}>
              <Text style={styles.createBtnText}>Publier mon profil expert</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#FFF' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0a5d68' },
  certifBadgeLarge: { backgroundColor: '#0a5d68', marginHorizontal: 15, marginTop: 15, padding: 18, borderTopLeftRadius: 15, borderTopRightRadius: 15, flexDirection: 'row', alignItems: 'center', borderLeftWidth: 6, borderLeftColor: '#b2dfdb' },
  certifLabel: { color: '#b2dfdb', fontSize: 9, fontWeight: 'bold', letterSpacing: 0.5 },
  certifId: { color: '#FFF', fontSize: 15, fontWeight: '900', marginVertical: 4 },
  statusBadgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  statusDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#4caf50', marginRight: 5 },
  certifStatus: { color: '#FFF', fontSize: 10, fontWeight: '600', opacity: 0.9 },
  statBoxLarge: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)', padding: 10, borderRadius: 12, minWidth: 80 },
  statNumberHeader: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  statTextHeader: { color: '#b2dfdb', fontSize: 7, fontWeight: 'bold', textAlign: 'center' },
  performanceDashboard: { flexDirection: 'row', backgroundColor: '#FFF', marginHorizontal: 15, paddingVertical: 15, borderBottomLeftRadius: 15, borderBottomRightRadius: 15, marginBottom: 10, elevation: 2, justifyContent: 'space-around', alignItems: 'center' },
  perfItem: { alignItems: 'center', flex: 1 },
  perfNumber: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginTop: 2 },
  perfLabel: { fontSize: 9, color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' },
  perfDivider: { width: 1, height: 30, backgroundColor: '#F1F5F9' },
  myCard: { backgroundColor: '#FFF', borderRadius: 15, padding: 15, elevation: 3, marginBottom: 15 },
  statusBadgePublic: { alignSelf: 'flex-start', backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 5, marginBottom: 10 },
  statusTextPublic: { color: '#166534', fontSize: 9, fontWeight: 'bold' },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 55, height: 55, borderRadius: 27.5, borderWidth: 2, borderColor: '#0a5d68' },
  cabinetName: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  idText: { fontSize: 11, color: '#94a3b8' },
  locText: { fontSize: 11, color: '#64748b', fontWeight: 'bold' },
  expertBadge: { backgroundColor: '#e0f2f1', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginRight: 5, marginBottom: 2, borderWidth: 0.5, borderColor: '#0a5d68' },
  expertBadgeText: { fontSize: 10, color: '#0a5d68', fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 15, paddingVertical: 7, borderRadius: 8 },
  actionText: { marginLeft: 6, fontWeight: 'bold', fontSize: 13 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#64748b', marginBottom: 20 },
  createBtn: { backgroundColor: '#0a5d68', padding: 15, borderRadius: 10 },
  createBtnText: { color: '#FFF', fontWeight: 'bold' }
});