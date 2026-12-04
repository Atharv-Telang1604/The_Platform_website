import { createContext, useContext, useState, useEffect } from 'react';

export const STUDIOS = [
  {
    id: 'kothrud-pune',
    name: 'The Platform — Kothrud',
    city: 'Pune',
    area: 'Kothrud',
    address: 'Karve Road, Kothrud, Pune, Maharashtra 411038',
    status: 'Active',
    isOpen: true,
    isExternal: false,
    phone: '+91 81493 01031',
    image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800',
    isPrimary: true,
    tagline: 'Creative Space for Podcasts, Shoots & Coworking',
    pricing: null,
    externalUrl: null,
  },
  {
    id: 'dp-road-pune',
    name: 'The Platform — DP Road',
    city: 'Pune',
    area: 'DP Road',
    address: 'DP Rd, Navasahyadri Society, Ganesh Nagar, Karvenagar, Pune, Maharashtra 411052',
    status: 'Active',
    isOpen: true,
    isExternal: false,
    phone: '+91 83788 43420',
    secondaryPhone: '+91 98340 71014',
    email: 'theplatformpune@gmail.com',
    googleMapsUrl: 'https://maps.app.goo.gl/GrMBBrcFCsddPAHE6',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    isPrimary: false,
    tagline: 'Pune\'s Open-Air Cultural & Event Venue for Arts, Events and Entertainment',
    pricing: {
      weekday: 18000,
      weekend: 20000,
      label: '₹18,000 Weekdays · ₹20,000 Weekends (6 Hours)',
    },
    specs: {
      seatedCapacity: 'Up to 230',
      standingCapacity: 'Up to 300',
      stage: '24 ft × 12 ft (Adjustable with 2 Side Steps)',
      soundCutoff: '9:45 PM Sharp',
      policy: '50% Advance Date Lock · 50% Balance 48h prior · Zero Refund',
    },
    externalUrl: null,
  },
];

const StudioContext = createContext(null);

export const StudioProvider = ({ children }) => {
  const [activeStudio, setActiveStudio] = useState(() => {
    const saved = localStorage.getItem('selected_studio_id');
    return STUDIOS.find((s) => s.id === saved) || STUDIOS[0];
  });
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const changeStudio = (studioId) => {
    const found = STUDIOS.find((s) => s.id === studioId);
    if (found) {
      setActiveStudio(found);
      localStorage.setItem('selected_studio_id', found.id);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('selected_studio_id')) {
      localStorage.setItem('selected_studio_id', STUDIOS[0].id);
    }
  }, []);

  return (
    <StudioContext.Provider
      value={{
        activeStudio,
        changeStudio,
        studios: STUDIOS,
        showLocationPicker,
        setShowLocationPicker,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export const useStudio = () => {
  const context = useContext(StudioContext);
  if (!context) {
    throw new Error('useStudio must be used within a StudioProvider');
  }
  return context;
};
