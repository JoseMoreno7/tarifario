import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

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
  const [subServicio, setSubServicio] = useState<GuiadoSubServicio | TransferSubServicio>('4');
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

    const servicioData = tarifario[servicio][subServicio as any];
    const tarifa = servicioData[rango];

    const total = rango === '30+' ? tarifa * numPax : tarifa;
    const porPax = total / numPax;

    setResultado({
      tarifaTotal: total.toFixed(2),
      tarifaPorPax: porPax.toFixed(2),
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
          <Text style={styles.title}>🧾 Tarifario 2025</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Tipo de Servicio:</Text>
          <Picker
            selectedValue={servicio}
            onValueChange={(itemValue) => {
              setServicio(itemValue as 'guiado' | 'transfer');
              setSubServicio(itemValue === 'guiado' ? '4' : 'lunch');
              setResultado(null);
            }}
            style={styles.picker}
          >
            <Picker.Item label="Servicio de Guiado" value="guiado" />
            <Picker.Item label="Servicio de Transfer / Escort" value="transfer" />
          </Picker>

          <Text style={styles.label}>Servicio Específico:</Text>
          <Picker
            selectedValue={subServicio}
            onValueChange={(itemValue) => {
              setSubServicio(itemValue as any);
              setResultado(null);
            }}
            style={styles.picker}
          >
            {getSubServicios().map((item) => (
              <Picker.Item key={item.value} label={item.label} value={item.value} />
            ))}
          </Picker>

          <Text style={styles.label}>Cantidad de PAX:</Text>
          <TextInput
            style={styles.input}
            value={pax}
            onChangeText={setPax}
            placeholder="Ej: 12"
            placeholderTextColor="#999"
            keyboardType="numeric"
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
            <Text style={styles.resultText}>📌 Resultado:</Text>
            <Text style={styles.resultText}>Servicio: {resultado.servicio.toUpperCase()}</Text>
            <Text style={styles.resultText}>SubServicio: {resultado.subServicio}</Text>
            <Text style={styles.resultText}>PAX: {resultado.pax}</Text>
            <Text style={styles.resultText}>Rango: {resultado.rango}</Text>
            <Text style={styles.resultText}>Total: ${resultado.tarifaTotal} USD</Text>
            <Text style={styles.resultText}>Por Persona: ${resultado.tarifaPorPax} USD</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  header: {
    marginVertical: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  formContainer: {
    marginTop: 10,
  },
  label: {
    marginTop: 15,
    fontWeight: '600',
    color: '#34495e',
  },
  picker: {
    backgroundColor: '#ecf0f1',
    marginTop: 5,
    borderRadius: 5,
  },
  input: {
    backgroundColor: '#ecf0f1',
    marginTop: 5,
    borderRadius: 5,
    paddingHorizontal: 10,
    height: 40,
    color: '#2c3e50',
  },
  button: {
    backgroundColor: '#3498db',
    marginTop: 20,
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  resultado: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#dff9fb',
    borderRadius: 8,
    borderColor: '#7ed6df',
    borderWidth: 1,
  },
  resultText: {
    color: '#34495e',
    marginBottom: 5,
  },
});
