import { useEffect, useRef } from "react";
import { View, Animated, Easing, StyleSheet } from "react-native";

/** Animacion dosje hapëse — i ngadaltë, pa 3D. */
export function FolderIntro() {
  const flap = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(flap, {
        toValue: 1,
        duration: 2600,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [flap, scale, opacity]);

  const flapRotate = flap.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-125deg"],
  });

  return (
    <Animated.View style={[styles.wrap, { opacity, transform: [{ scale }] }]}>
      <View style={styles.tab} />
      <View style={styles.body}>
        <Animated.View
          style={[
            styles.flap,
            styles.flapShadow,
            { transform: [{ perspective: 600 }, { rotateX: flapRotate }] },
          ]}
        />
        <View style={styles.paper} />
        <View style={styles.paper2} />
      </View>
    </Animated.View>
  );
}

const FOLDER_W = 140;
const FOLDER_H = 108;

const styles = StyleSheet.create({
  wrap: {
    width: FOLDER_W,
    height: FOLDER_H + 14,
    alignSelf: "center",
    marginBottom: 12,
  },
  tab: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 58,
    height: 20,
    backgroundColor: "#818CF8",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    zIndex: 2,
  },
  body: {
    position: "absolute",
    top: 16,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#6366F1",
    borderRadius: 14,
    borderTopLeftRadius: 0,
    overflow: "visible",
    shadowColor: "#4F46E5",
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  flap: {
    position: "absolute",
    top: 0,
    left: 4,
    right: 4,
    height: 52,
    backgroundColor: "#A5B4FC",
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(79,70,229,0.3)",
    zIndex: 3,
  },
  flapShadow: {
    shadowColor: "#312E81",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  paper: {
    position: "absolute",
    bottom: 14,
    left: 16,
    right: 16,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 4,
  },
  paper2: {
    position: "absolute",
    bottom: 22,
    left: 22,
    right: 22,
    height: 22,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 3,
  },
});
