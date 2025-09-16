import { Picker } from '@react-native-picker/picker';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

type Rango =
  | '1-4'
  | '5-9'
  | '10-14'
  | '15-19'
  | '20-24'
  | '25-29'
  | '30+';

type GuiadoSubServicio = '3' | '4' | '6' | '8' | 'adicional' | 'disposicion';
type TransferSubServicio = 'lunch' | 'dinner';

type GuiadoTarifas = Record<Rango, number>;
type TransferTarifas = Record<Rango, number>;

type TarifarioData = {
  guiado: Record<GuiadoSubServicio, GuiadoTarifas>;
  transfer: Record<TransferSubServicio, TransferTarifas>;
};

const tarifario: TarifarioData = {
  guiado: {
    '3': { '1-4': 44.32, '5-9': 49.49, '10-14': 54.67, '15-19': 62.79, '20-24': 73.13, '25-29': 84.21, '30+': 2.32 },
    '4': { '1-4': 59.10, '5-9': 69.44, '10-14': 79.78, '15-19': 93.08, '20-24': 107.85, '25-29': 122.63, '30+': 3.48 },
    '6': { '1-4': 79.04, '5-9': 93.82, '10-14': 107.85, '15-19': 120.36, '20-24': 147.01, '25-29': 166.95, '30+': 5.79 },
    '8': { '1-4': 108.59, '5-9': 123.37, '10-14': 137.70, '15-19': 158.83, '20-24': 185.42, '25-29': 212.75, '30+': 6.94 },
    'adicional': { '1-4': 14.77, '5-9': 19.21, '10-14': 22.90, '15-19': 28.07, '20-24': 32.34, '25-29': 39.15, '30+': 1.16 },
    'disposicion': { '1-4': 21.42, '5-9': 25.86, '10-14': 29.55, '15-19': 34.72, '20-24': 39.89, '25-29': 45.80, '30+': 2.31 },
  },
  transfer: {
    lunch: { '1-4': 19.95, '5-9': 24.38, '10-14': 28.07, '15-19': 33.24, '20-24': 39.15, '25-29': 44.32, '30+': 2.32 },
    dinner: { '1-4': 26.59, '5-9': 34.72, '10-14': 42.85, '15-19': 52.45, '20-24': 61.31, '25-29': 70.92, '30+': 2.31 },
  },
};

export default function TarifarioCalculator() {
  const [servicio, setServicio] = useState<'guiado' | 'transfer'>('guiado');
  const [subServicio, setSubServicio] = useState<string>('4');
  const [pax, setPax] = useState('');
  const [resultado, setResultado] = useState<null | {
    tarifaTotal: string;
    tarifaPorPax: string;
    servicio: string;
    subServicio: string;
    pax: number;
    rango: Rango;
  }>(null);

  const limpiarCampos = () => {
    setPax('');
    setResultado(null);
  };

  const calcularTarifa = () => {
    const numPax = parseInt(pax);
    if (!numPax || numPax < 1) {
      Alert.alert('Error', 'Por favor ingresa un número válido de PAX');
      return;
    }

    let rango: Rango = '1-4';
    if (numPax >= 5 && numPax <= 9) rango = '5-9';
    else if (numPax >= 10 && numPax <= 14) rango = '10-14';
    else if (numPax >= 15 && numPax <= 19) rango = '15-19';
    else if (numPax >= 20 && numPax <= 24) rango = '20-24';
    else if (numPax >= 25 && numPax <= 29) rango = '25-29';
    else if (numPax >= 30) rango = '30+';

    // Solución al error TypeScript
    const servicioData = (tarifario[servicio] as any)[subServicio];
    const tarifa = servicioData[rango];

    const roundToTwo =  (num: number) => {
      return Math.round(num * 100)/100;
    };
    
    const total = rango === '30+' ? tarifa * numPax : tarifa;
    const porPax = total / numPax;

    setResultado({
      tarifaTotal: roundToTwo(total).toFixed(2),
      tarifaPorPax: roundToTwo(porPax).toFixed(2),
      servicio,
      subServicio,
      pax: numPax,
      rango,
    });
  };

  const getSubServicios = () => {
    return servicio === 'guiado'
      ? [
          { label: 'Tour Guiado 3 HRS', value: '3' },
          { label: 'Tour Guiado 4 HRS', value: '4' },
          { label: 'Tour Guiado 6 HRS', value: '6' },
          { label: 'Tour Guiado 8 HRS', value: '8' },
          { label: 'Hora Adicional', value: 'adicional' },
          { label: 'Hora a Disposición', value: 'disposicion' },
        ]
      : [
          { label: 'Escort Lunch (07:00–18:00)', value: 'lunch' },
          { label: 'Escort Dinner (18:00–22:00)', value: 'dinner' },
        ];
  };

  

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Tarifario</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Servicio:</Text>
          <Picker
            mode="dropdown"                 // 👈 clave
            selectedValue={servicio}
            onValueChange={(v) => { /* ... */ }}
            style={[styles.picker, styles.textDark]}
            dropdownIconColor="#111"
          >
            <Picker.Item label="Servicio de Guiado" value="guiado" color="#111" />
            <Picker.Item label="Servicio de Transfer / Escort" value="transfer" color="#111" />
          </Picker>


          <Text style={styles.label}>Tiempo:</Text>
          <Picker
            mode="dropdown"
            selectedValue={subServicio}
            onValueChange={(v) => { /* ... */ }}
            style={[styles.picker, styles.textDark]}
            dropdownIconColor="#111"
          >
            {getSubServicios().map(i => (
              <Picker.Item key={i.value} label={i.label} value={i.value} color="#111" />
            ))}
          </Picker>


          <Text style={styles.label}>PAX:</Text>
          <TextInput
            style={[styles.input, styles.textDark]}
            value={pax}
            onChangeText={setPax}
            placeholder="Ej: 12"
            placeholderTextColor="#6B7280"
            selectionColor="#111"
          />


          <TouchableOpacity style={styles.button} onPress={calcularTarifa}>
            <Text style={styles.buttonText}>Calcular Tarifa</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.button, { backgroundColor: '#f44336' }]} onPress={limpiarCampos}>
            <Text style={styles.buttonText}>Vaciar</Text>
          </TouchableOpacity>
        </View>

        {resultado && (
          <View style={styles.resultado}>
            <Text style={styles.resultTitle}>📌 Resultado:</Text>
            <Text style={styles.resultText}>Servicio: {resultado.servicio.toUpperCase()}</Text>
            <Text style={styles.resultText}>Tiempo: {resultado.subServicio}</Text>
            <Text style={styles.resultText}>PAX: {resultado.pax}</Text>
            <Text style={styles.resultText}>Rango: {resultado.rango}</Text>
            <Text style={styles.resultHighlight}>Total: ${resultado.tarifaTotal} USD</Text>
            <Text style={styles.resultHighlight}>Por Persona: ${resultado.tarifaPorPax} USD</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
  },
  header: {
    marginVertical: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  formContainer: {
    marginTop: 10,
  },
  label: {
    marginTop: 15,
    marginBottom: 8,
    fontWeight: '600',
    fontSize: 16,
    color: '#2c3e50',
  },
  picker: {
    backgroundColor: '#ffffff',
    marginBottom: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 50,
    fontSize: 16,
    color: '#2c3e50',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#3498db',
    marginTop: 20,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  resultado: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderColor: '#27ae60',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#27ae60',
    marginBottom: 10,
  },
  resultText: {
    color: '#2c3e50',
    marginBottom: 8,
    fontSize: 15,
  },
  resultHighlight: {
    color: '#27ae60',
    marginBottom: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },

  textDark: { color: '#111111' },
});