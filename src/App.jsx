import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  signInWithCustomToken 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  arrayUnion 
} from 'firebase/firestore';

// Pages
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import ExerciseLibrary from './pages/ExerciseLibrary';
import ActiveWorkout from './pages/ActiveWorkout';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';

// Components
import Layout from './components/Layout';

// Utils
import { calculateMacros, generateSchedule } from './utils/helpers';

// --- Firebase Setup ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

function AppRoutes() {
  const [user, setUser] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [macros, setMacros] = useState(null);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [history, setHistory] = useState([]); 
  const [calendarOverrides, setCalendarOverrides] = useState({}); 
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  // --- Auth Handlers ---

  useEffect(() => {
    const initAuth = async () => {
      // eslint-disable-next-line no-undef
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        try {
          // eslint-disable-next-line no-undef
          await signInWithCustomToken(auth, __initial_auth_token);
        } catch (e) {
          console.error("Custom token auth failed", e);
        }
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setIsLoading(true);
        setAuthUser(u);
        try {
          const userDoc = await getDoc(doc(db, 'users', u.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser(userData.profile);
            setSchedule(userData.schedule);
            setMacros(userData.macros);
            setCalendarOverrides(userData.calendarOverrides || {});
            setHistory(userData.history || []);
            // Determine redirect based on current location if needed
            if (location.pathname === '/login' || location.pathname === '/onboarding') {
                navigate('/');
            }
          } else {
            navigate('/onboarding');
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setAuthUser(null);
        setUser(null);
        setSchedule(null);
        setMacros(null);
        setHistory([]);
        setCalendarOverrides({});
        setIsLoading(false);
        // If not on a public page, redirect to login
        if (location.pathname !== '/login') {
            navigate('/login');
        }
      }
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
      alert("Failed to login with Google. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleOnboardingComplete = async (userData) => {
    const newSchedule = generateSchedule(userData);
    const newMacros = calculateMacros(userData.weight, userData.goal);
    
    setUser(userData);
    setSchedule(newSchedule);
    setMacros(newMacros);

    if (authUser) {
      try {
        await setDoc(doc(db, 'users', authUser.uid), {
          profile: userData,
          schedule: newSchedule,
          macros: newMacros,
          calendarOverrides: {},
          history: []
        });
      } catch (e) {
        console.error("Error saving user data", e);
      }
    }
    navigate('/');
  };

  const handleProfileUpdate = async (updatedData) => {
    const newSchedule = generateSchedule(updatedData);
    const newMacros = calculateMacros(updatedData.weight, updatedData.goal);

    setUser(updatedData);
    setSchedule(newSchedule);
    setMacros(newMacros);

    if (authUser) {
      try {
        await updateDoc(doc(db, 'users', authUser.uid), {
          profile: updatedData,
          schedule: newSchedule,
          macros: newMacros
        });
      } catch (e) {
        console.error("Error updating profile", e);
      }
    }
    navigate('/profile');
  };

  const handleStartWorkout = (workout) => {
    setActiveWorkout(workout);
    navigate('/workout');
  };

  const completeWorkout = async (result) => {
    const newHistoryItem = { 
      date: new Date().toISOString(), 
      rating: result.rating,
      weights: result.weights 
    };
    const newHistory = [...history, newHistoryItem];
    setHistory(newHistory);
    
    if (result.rating === 'Easy') {
      console.log("Plan updated: Increasing difficulty");
    }

    if (authUser) {
       try {
         await updateDoc(doc(db, 'users', authUser.uid), {
           history: arrayUnion(newHistoryItem)
         });
       } catch (e) {
         console.error("Error saving history", e);
       }
    }

    setActiveWorkout(null);
    navigate('/');
  };

  const handleEditPlan = async () => {
    // This function was used in Dashboard/Calendar quick actions, keeping it but now we have a full edit page too.
    const areas = ['none', 'chest', 'arms', 'legs'];
    const currentIdx = areas.indexOf(user.focusArea);
    const nextArea = areas[(currentIdx + 1) % areas.length];
    
    const newUser = { ...user, focusArea: nextArea };
    setUser(newUser);
    
    // Regenerate logic inline
    const { schedule: newSchedule } = generateSchedule(newUser); // Using helper directly
    setSchedule(newSchedule);
    
    alert(`Plan updated! Now focusing on: ${nextArea === 'none' ? 'Balanced' : nextArea}`);

    if (authUser) {
      try {
        await updateDoc(doc(db, 'users', authUser.uid), {
          'profile.focusArea': nextArea,
          schedule: newSchedule
        });
      } catch (e) {
         console.error("Error saving plan update", e);
      }
    }
  };

  const handleUpdateOverrides = (updateFn) => {
    setCalendarOverrides(prev => {
      const newState = updateFn(prev);
      if (authUser) {
        updateDoc(doc(db, 'users', authUser.uid), {
          calendarOverrides: newState
        }).catch(e => console.error("Error saving overrides", e));
      }
      return newState;
    });
  };

  if (isLoading) {
    return <div className="min-h-svh bg-black flex items-center justify-center text-zinc-500">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={
        !authUser ? <Login onLogin={handleGoogleLogin} /> : <Navigate to={user ? "/" : "/onboarding"} />
      } />
      
      <Route path="/onboarding" element={
        authUser ? (user ? <Navigate to="/" /> : <Onboarding onComplete={handleOnboardingComplete} initialName={authUser.displayName?.split(' ')[0]} />) : <Navigate to="/login" />
      } />

      <Route element={authUser && user ? <Layout /> : <Navigate to="/login" />}>
        <Route path="/" element={
          <Dashboard 
            user={user} 
            schedule={schedule} 
            macros={macros} 
            onStartWorkout={handleStartWorkout} 
            onEditPlan={handleEditPlan} // Passed but was only used in Calendar before? No, Edit Plan was a prop.
            overrides={calendarOverrides} 
          />
        } />
        <Route path="/calendar" element={
          <Calendar 
            schedule={schedule} 
            overrides={calendarOverrides} 
            onUpdateOverrides={handleUpdateOverrides} 
            onEditPlan={handleEditPlan} // Used in CalendarView
            history={history}
          />
        } />
        <Route path="/exercises" element={<ExerciseLibrary />} />
        <Route path="/profile" element={
          <Profile 
            user={user} 
            authUser={authUser} 
            onLogout={handleLogout} 
            onEditProfile={() => navigate('/edit-profile')} 
          />
        } />
        <Route path="/edit-profile" element={
          <EditProfile 
            user={user}
            onUpdate={handleProfileUpdate}
          />
        } />
        <Route path="/workout" element={
          activeWorkout ? (
            <ActiveWorkout 
              workout={activeWorkout} 
              onComplete={completeWorkout} 
              history={history} 
            />
          ) : <Navigate to="/" />
        } />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}