import AsyncStorage from '@react-native-async-storage/async-storage';

export const uuid = () => Math.random().toString(36).slice(2, 9);

export async function loadOrInit(key, sample) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      await AsyncStorage.setItem(key, JSON.stringify(sample));
      return sample;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.warn('Storage load error', e);
    return sample;
  }
}

export async function save(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage save error', e);
  }
}
