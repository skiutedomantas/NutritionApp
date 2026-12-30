import { router, useLocalSearchParams } from "expo-router";
import { View, Text, Pressable } from "react-native";

export default function MealLog(){

  const {category} = useLocalSearchParams();
  return (
    <View>
       <Pressable onPress={() => router.back()}>
        <Text>Go back</Text>
      </Pressable>
      <Text>Meal logs will be here</Text>
      <Text>{category}</Text>
    </View>
  )
}