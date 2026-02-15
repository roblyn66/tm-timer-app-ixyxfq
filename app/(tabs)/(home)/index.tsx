
import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, View, Text, TouchableOpacity, Platform } from "react-native";
import { colors } from "@/styles/commonStyles";
import { IconSymbol } from "@/components/IconSymbol";
import * as Haptics from "expo-haptics";
import { Audio } from "expo-av";

export default function HomeScreen() {
  const [seconds, setSeconds] = useState(-60);
  const [isRunning, setIsRunning] = useState(false);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasPlayedChime = useRef(false);
  const hasPlayedStartVoice = useRef(false);
  const hasPlayedEndVoice = useRef(false);

  useEffect(() => {
    console.log("Timer state changed - isRunning:", isRunning, "seconds:", seconds);
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  useEffect(() => {
    if (seconds === -60 && isRunning && voiceEnabled && !hasPlayedStartVoice.current) {
      console.log("Playing start voice prompt");
      playVoicePrompt("start");
      hasPlayedStartVoice.current = true;
    }

    if (seconds === 1200 && !hasPlayedChime.current) {
      console.log("20 minutes reached - playing chime");
      if (chimeEnabled) {
        playChime();
      }
      if (voiceEnabled && !hasPlayedEndVoice.current) {
        playVoicePrompt("end");
        hasPlayedEndVoice.current = true;
      }
      hasPlayedChime.current = true;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [seconds, isRunning, chimeEnabled, voiceEnabled]);

  const playChime = async () => {
    try {
      console.log("Attempting to play chime sound");
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' },
        { shouldPlay: true }
      );
      await sound.playAsync();
    } catch (error) {
      console.error("Error playing chime:", error);
    }
  };

  const playVoicePrompt = async (type: "start" | "end") => {
    console.log("Voice prompt requested:", type);
  };

  const handleStart = () => {
    console.log("User tapped Start button");
    setIsRunning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleStop = () => {
    console.log("User tapped Stop button");
    setIsRunning(false);
    setSeconds(-60);
    hasPlayedChime.current = false;
    hasPlayedStartVoice.current = false;
    hasPlayedEndVoice.current = false;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const formatTime = (totalSeconds: number) => {
    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);
    const mins = Math.floor(absSeconds / 60);
    const secs = absSeconds % 60;
    const formattedMins = String(mins).padStart(2, '0');
    const formattedSecs = String(secs).padStart(2, '0');
    const sign = isNegative ? '-' : '';
    return `${sign}${formattedMins}:${formattedSecs}`;
  };

  const getPhaseText = () => {
    if (seconds < 0) {
      return "Sit comfortably. Close your eyes.";
    } else if (seconds >= 0 && seconds < 1200) {
      return "";
    } else {
      return "Meditation complete. Take your time.";
    }
  };

  const timeDisplay = formatTime(seconds);
  const phaseText = getPhaseText();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appTitle}>Transcendental</Text>
        <Text style={styles.appTitle}>Meditation Timer</Text>
      </View>

      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{timeDisplay}</Text>
        {phaseText ? (
          <Text style={styles.phaseText}>{phaseText}</Text>
        ) : null}
      </View>

      <View style={styles.buttonContainer}>
        {!isRunning ? (
          <TouchableOpacity style={styles.startButton} onPress={handleStart}>
            <Text style={styles.startButtonText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
            <Text style={styles.stopButtonText}>Stop</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity 
        style={styles.settingsButton}
        onPress={() => {
          console.log("User tapped settings button");
          setShowSettings(!showSettings);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
      >
        <IconSymbol 
          ios_icon_name="gear" 
          android_material_icon_name="settings" 
          size={24} 
          color={colors.textSecondary} 
        />
      </TouchableOpacity>

      {showSettings ? (
        <View style={styles.settingsPanel}>
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => {
              console.log("Toggling chime - current:", chimeEnabled);
              setChimeEnabled(!chimeEnabled);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={styles.settingText}>Chime at 20:00</Text>
            <View style={[styles.toggle, chimeEnabled && styles.toggleActive]}>
              <View style={[styles.toggleCircle, chimeEnabled && styles.toggleCircleActive]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => {
              console.log("Toggling voice - current:", voiceEnabled);
              setVoiceEnabled(!voiceEnabled);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={styles.settingText}>Voice prompts</Text>
            <View style={[styles.toggle, voiceEnabled && styles.toggleActive]}>
              <View style={[styles.toggleCircle, voiceEnabled && styles.toggleCircleActive]} />
            </View>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? 48 : 0,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '300',
    color: colors.text,
    letterSpacing: 2,
    textAlign: 'center',
  },
  timerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  timerText: {
    fontSize: 72,
    fontWeight: '200',
    color: colors.text,
    letterSpacing: 4,
    marginBottom: 40,
  },
  phaseText: {
    fontSize: 18,
    fontWeight: '300',
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 28,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 120,
    alignItems: 'center',
  },
  startButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  startButtonText: {
    fontSize: 24,
    fontWeight: '300',
    color: colors.text,
    letterSpacing: 2,
  },
  stopButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  stopButtonText: {
    fontSize: 24,
    fontWeight: '300',
    color: colors.text,
    letterSpacing: 2,
  },
  settingsButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 68 : 60,
    right: 24,
    padding: 8,
  },
  settingsPanel: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 128 : 120,
    right: 24,
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.accent,
    minWidth: 200,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '300',
    color: colors.text,
    marginRight: 16,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: colors.accent,
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.textSecondary,
  },
  toggleCircleActive: {
    backgroundColor: colors.text,
    alignSelf: 'flex-end',
  },
});
