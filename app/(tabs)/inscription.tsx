import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  TouchableOpacity, 
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Linking
} from 'react-native';
import { useRouter } from 'expo-router';

const InscriptionScreen = () => {
  const router = useRouter();

  // --- LES RÉSERVOIRS (STATES) ---
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [codeSaisi, setCodeSaisi] = useState('');
  const [codeGenere, setCodeGenere] = useState<number | null>(null);
  const [etapeVerification, setEtapeVerification] = useState(false);

  // --- VÉRIFICATION AUTOMATIQUE DU CODE ---
  useEffect(() => {
    if (codeSaisi.length === 4) {
      if (parseInt(codeSaisi) === codeGenere) {
        // Succès : Redirection immédiate sans bouton
        router.push("/choix-type");
      } else {
        Alert.alert("Erreur", "Le code saisi est incorrect.");
        setCodeSaisi(''); // On vide le champ pour qu'il réessaye
      }
    }
  }, [codeSaisi]);

  // --- LOGIQUE WHATSAPP GRATUITE ---
  const gererInscription = () => {
    if (!nom || !telephone || !motDePasse) {
      Alert.alert("Attention", "Veuillez remplir tous les champs.");
      return;
    }

    // Nettoyage du numéro pour l'URL
    let numeroNettoye = telephone.replace(/[^0-9]/g, ''); 
    if (numeroNettoye.startsWith('6')) {
      numeroNettoye = '237' + numeroNettoye;
    }

    const nouveauCode = Math.floor(1000 + Math.random() * 9000);
    setCodeGenere(nouveauCode);

    const message = `'' Mon code de validation ImmoApps est : ${nouveauCode} ''`;
    const url = `https://wa.me/${numeroNettoye}?text=${encodeURIComponent(message)}`;

    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
        setEtapeVerification(true);
      } else {
        Alert.alert("Erreur", "Veuillez installer WhatsApp.");
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          
          <View style={styles.header}>
            <Text style={styles.title}>Devenir Vendeur</Text>
            <Text style={styles.slogan}>'' L'immobilier sur vous et par tous ''</Text>
          </View>

          <View style={styles.form}>
            {!etapeVerification ? (
              <>
                <Text style={styles.label}>Nom complet</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="Ex: Jean Paul Nguemo" 
                  placeholderTextColor="#95a5a6" 
                  value={nom}
                  onChangeText={setNom}
                />
                
                <Text style={styles.label}>N° WhatsApp</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="Ex: 678 525 900" 
                  keyboardType="phone-pad" 
                  placeholderTextColor="#95a5a6" 
                  value={telephone}
                  onChangeText={setTelephone}
                />

                <Text style={styles.label}>Mot de passe</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="••••••••" 
                  secureTextEntry={true} 
                  placeholderTextColor="#95a5a6" 
                  value={motDePasse}
                  onChangeText={setMotDePasse}
                />

                <TouchableOpacity style={styles.registerButton} onPress={gererInscription}>
                  <Text style={styles.registerButtonText}>RECEVOIR MON CODE</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.verificationBox}>
                <Text style={styles.labelCode}>Code reçu sur WhatsApp</Text>
                <TextInput 
                  style={styles.codeInput} 
                  placeholder="0000" 
                  keyboardType="numeric"
                  maxLength={4}
                  autoFocus={true} // Ouvre le clavier tout de suite
                  value={codeSaisi}
                  onChangeText={setCodeSaisi}
                />
                <Text style={styles.infoText}>Vérification automatique après 4 chiffres...</Text>
                
                <TouchableOpacity onPress={() => setEtapeVerification(false)} style={styles.retryButton}>
                  <Text style={styles.retryText}>Modifier le numéro</Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Text style={styles.backButtonText}>Retour</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a5d68' },
  scrollContainer: { padding: 25, alignItems: 'center' },
  header: { marginTop: 50, alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 28, fontWeight: '300', color: '#FFFFFF', letterSpacing: 1 },
  slogan: { fontSize: 14, color: '#bdc3c7', marginTop: 8, fontStyle: 'italic', textAlign: 'center' },
  form: { width: '100%' },
  label: { color: '#D4AF37', fontSize: 13, marginBottom: 8, marginLeft: 5, textTransform: 'uppercase' },
  input: { backgroundColor: '#FFFFFF', padding: 15, borderRadius: 8, marginBottom: 15, fontSize: 16, color: '#2c3e50' },
  verificationBox: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 30, borderRadius: 15, alignItems: 'center' },
  labelCode: { color: '#FFF', marginBottom: 15, fontStyle: 'italic', fontSize: 16 },
  codeInput: { backgroundColor: '#FFF', width: '80%', padding: 15, borderRadius: 8, textAlign: 'center', fontSize: 32, fontWeight: 'bold', color: '#0a5d68' },
  infoText: { color: '#bdc3c7', fontSize: 12, marginTop: 10 },
  registerButton: { backgroundColor: '#D4AF37', padding: 18, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  registerButtonText: { color: '#0a5d68', fontWeight: 'bold', fontSize: 15 },
  retryButton: { marginTop: 20 },
  retryText: { color: '#bdc3c7', fontSize: 13, textDecorationLine: 'underline' },
  backButton: { marginTop: 30, alignItems: 'center' },
  backButtonText: { color: '#bdc3c7', fontSize: 14 },
});

export default InscriptionScreen;