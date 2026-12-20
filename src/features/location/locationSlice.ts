import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";

interface LocationState {
  city: string;
  pincode: string;
  siteName: string;
  fullAddress: string;
  roadWidthDescription: string;
  supervisorName: string;
  supervisorPhone: string;
}

const initialState: LocationState = {
  city: "Bangalore",
  pincode: "560001",
  siteName: "Koramangala Villa Residence",
  fullAddress: "Plot #12, 3rd Cross, 4th Block, Koramangala, Bangalore - 560034",
  roadWidthDescription: "30ft Wide Road (Accessible by 10-wheel tippers & crane trucks)",
  supervisorName: "Rajesh Sharma",
  supervisorPhone: "+91 98765 43210",
};

export const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setLocation: (
      state,
      action: PayloadAction<{ city: string; pincode: string }>
    ) => {
      state.city = action.payload.city;
      state.pincode = action.payload.pincode;
    },
    updateSiteDetails: (
      state,
      action: PayloadAction<Partial<LocationState>>
    ) => {
      Object.assign(state, action.payload);
    },
  },
});

export const { setLocation, updateSiteDetails } = locationSlice.actions;

export const selectLocation = (state: RootState) => state.location;

export default locationSlice.reducer;
