import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  setDoc,
  writeBatch,
  Timestamp
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
import { db, storage } from '../config/firebase';
import {
  ComponentData,
  ComponentImportData,
  User,
  QuizCategory,
  QuizQuestion,
  QuizImportData,
  QuizResult,
  QuizResultData,
  StudyMaterial,
  QuestionType,
  Difficulty,
  QuizOption
} from '../types';

// ============================================================================
// COLLECTION NAMES
// ============================================================================
const COLLECTIONS = {
  USERS: 'users',
  COMPONENTS: 'components',
  QUIZ_CATEGORIES: 'quiz_categories',
  QUESTIONS: 'questions',
  QUIZ_RESULTS: 'quiz_results',
  STUDY_MATERIALS: 'study_materials',
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Converts Firestore Timestamp to ISO string
 */
const timestampToString = (timestamp: any): string => {
  if (timestamp && timestamp.toDate) {
    return timestamp.toDate().toISOString();
  }
  return new Date().toISOString();
};

/**
 * Upload file to Firebase Storage
 */
export const uploadFile = async (
  file: File,
  path: string
): Promise<string> => {
  try {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
};

/**
 * Upload base64 string as file
 */
export const uploadBase64 = async (
  base64Data: string,
  filename: string,
  path: string
): Promise<string> => {
  try {
    // Convert base64 to blob
    const response = await fetch(base64Data);
    const blob = await response.blob();

    const storageRef = ref(storage, `${path}/${filename}`);
    await uploadBytes(storageRef, blob);
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.error('Error uploading base64:', error);
    throw error;
  }
};

/**
 * Delete file from Firebase Storage
 */
export const deleteFile = async (url: string): Promise<void> => {
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting file:', error);
    // Don't throw - file might already be deleted
  }
};

// ============================================================================
// DATABASE INITIALIZATION
// ============================================================================

/**
 * Initialize database with seed data if empty
 */
export const initDB = async (): Promise<void> => {
  try {
    // Check if admin user exists
    const usersRef = collection(db, COLLECTIONS.USERS);
    const usersSnapshot = await getDocs(usersRef);

    if (usersSnapshot.empty) {
      // Add default admin user
      await addDoc(usersRef, {
        name: 'Admin',
        email: 'admin@example.com',
        password: 'admin123', // In production, hash this!
        role: 'admin',
        createdAt: Timestamp.now()
      });

      console.log('Database initialized with admin user');
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

// ============================================================================
// USER MANAGEMENT
// ============================================================================

export const getUsers = async (): Promise<User[]> => {
  try {
    const usersRef = collection(db, COLLECTIONS.USERS);
    const snapshot = await getDocs(usersRef);

    return snapshot.docs.map(doc => ({
      id: parseInt(doc.id) || Date.now(),
      ...doc.data() as Omit<User, 'id'>
    }));
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  try {
    const usersRef = collection(db, COLLECTIONS.USERS);
    const q = query(usersRef, where('email', '==', email));
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    return {
      id: parseInt(doc.id) || Date.now(),
      ...doc.data() as Omit<User, 'id'>
    };
  } catch (error) {
    console.error('Error getting user by email:', error);
    return null;
  }
};

export const findUserByName = async (name: string): Promise<User | null> => {
  try {
    const usersRef = collection(db, COLLECTIONS.USERS);
    const q = query(usersRef, where('name', '==', name));
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    return {
      id: parseInt(doc.id) || Date.now(),
      ...doc.data() as Omit<User, 'id'>
    };
  } catch (error) {
    console.error('Error finding user by name:', error);
    return null;
  }
};

export const addUser = async (user: Omit<User, 'id'>): Promise<User> => {
  try {
    const usersRef = collection(db, COLLECTIONS.USERS);
    const docRef = await addDoc(usersRef, {
      ...user,
      createdAt: Timestamp.now()
    });

    return {
      id: parseInt(docRef.id) || Date.now(),
      ...user
    };
  } catch (error) {
    console.error('Error adding user:', error);
    throw error;
  }
};

export const updateUserRole = async (userId: number, role: 'admin' | 'user'): Promise<void> => {
  try {
    const userRef = doc(db, COLLECTIONS.USERS, userId.toString());
    await updateDoc(userRef, { role });
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

// ============================================================================
// COMPONENT MANAGEMENT
// ============================================================================

export const getComponents = async (): Promise<ComponentData[]> => {
  try {
    const componentsRef = collection(db, COLLECTIONS.COMPONENTS);
    const snapshot = await getDocs(componentsRef);

    return snapshot.docs.map(doc => ({
      id: parseInt(doc.id) || Date.now(),
      ...doc.data(),
      created_at: timestampToString(doc.data().created_at),
      updated_at: timestampToString(doc.data().updated_at)
    } as ComponentData));
  } catch (error) {
    console.error('Error getting components:', error);
    return [];
  }
};

export const getComponent = async (id: number): Promise<ComponentData | null> => {
  try {
    const componentRef = doc(db, COLLECTIONS.COMPONENTS, id.toString());
    const snapshot = await getDoc(componentRef);

    if (!snapshot.exists()) return null;

    return {
      id: parseInt(snapshot.id) || id,
      ...snapshot.data(),
      created_at: timestampToString(snapshot.data().created_at),
      updated_at: timestampToString(snapshot.data().updated_at)
    } as ComponentData;
  } catch (error) {
    console.error('Error getting component:', error);
    return null;
  }
};

export const addComponent = async (component: ComponentImportData): Promise<ComponentData> => {
  try {
    const componentsRef = collection(db, COLLECTIONS.COMPONENTS);
    const newComponent = {
      ...component,
      created_at: Timestamp.now(),
      updated_at: Timestamp.now()
    };

    const docRef = await addDoc(componentsRef, newComponent);

    return {
      id: parseInt(docRef.id) || Date.now(),
      ...component,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error adding component:', error);
    throw error;
  }
};

export const updateComponent = async (id: number, component: Partial<ComponentData>): Promise<void> => {
  try {
    const componentRef = doc(db, COLLECTIONS.COMPONENTS, id.toString());
    await updateDoc(componentRef, {
      ...component,
      updated_at: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating component:', error);
    throw error;
  }
};

export const deleteComponent = async (id: number): Promise<void> => {
  try {
    const componentRef = doc(db, COLLECTIONS.COMPONENTS, id.toString());

    // Get component to delete associated files
    const componentSnap = await getDoc(componentRef);
    if (componentSnap.exists()) {
      const data = componentSnap.data();

      // Delete associated images
      const imageUrls = [
        data.schematic_image_url,
        data.physical_image_url,
        data.pinout_image_url
      ].filter(Boolean);

      for (const url of imageUrls) {
        try {
          await deleteFile(url as string);
        } catch (error) {
          console.log('Could not delete image:', url);
        }
      }
    }

    await deleteDoc(componentRef);
  } catch (error) {
    console.error('Error deleting component:', error);
    throw error;
  }
};

export const importComponents = async (components: ComponentImportData[]): Promise<number> => {
  try {
    const batch = writeBatch(db);
    const componentsRef = collection(db, COLLECTIONS.COMPONENTS);

    components.forEach(component => {
      const docRef = doc(componentsRef);
      batch.set(docRef, {
        ...component,
        created_at: Timestamp.now(),
        updated_at: Timestamp.now()
      });
    });

    await batch.commit();
    return components.length;
  } catch (error) {
    console.error('Error importing components:', error);
    throw error;
  }
};

// ============================================================================
// QUIZ CATEGORY MANAGEMENT
// ============================================================================

export const getQuizCategories = async (): Promise<QuizCategory[]> => {
  try {
    const categoriesRef = collection(db, COLLECTIONS.QUIZ_CATEGORIES);
    const snapshot = await getDocs(categoriesRef);

    return snapshot.docs.map(doc => ({
      id: parseInt(doc.id) || Date.now(),
      ...doc.data()
    } as QuizCategory));
  } catch (error) {
    console.error('Error getting quiz categories:', error);
    return [];
  }
};

export const addQuizCategory = async (category: Omit<QuizCategory, 'id'>): Promise<QuizCategory> => {
  try {
    const categoriesRef = collection(db, COLLECTIONS.QUIZ_CATEGORIES);
    const docRef = await addDoc(categoriesRef, category);

    return {
      id: parseInt(docRef.id) || Date.now(),
      ...category
    };
  } catch (error) {
    console.error('Error adding quiz category:', error);
    throw error;
  }
};

export const updateQuizCategory = async (id: number, category: Partial<QuizCategory>): Promise<void> => {
  try {
    const categoryRef = doc(db, COLLECTIONS.QUIZ_CATEGORIES, id.toString());
    await updateDoc(categoryRef, category);
  } catch (error) {
    console.error('Error updating quiz category:', error);
    throw error;
  }
};

export const deleteQuizCategory = async (id: number): Promise<void> => {
  try {
    // Delete all questions in this category
    const questionsRef = collection(db, COLLECTIONS.QUESTIONS);
    const q = query(questionsRef, where('category_id', '==', id));
    const snapshot = await getDocs(q);

    const batch = writeBatch(db);
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Delete the category
    const categoryRef = doc(db, COLLECTIONS.QUIZ_CATEGORIES, id.toString());
    batch.delete(categoryRef);

    await batch.commit();
  } catch (error) {
    console.error('Error deleting quiz category:', error);
    throw error;
  }
};

// ============================================================================
// QUIZ QUESTION MANAGEMENT
// ============================================================================

export const getQuestions = async (categoryId?: number): Promise<QuizQuestion[]> => {
  try {
    const questionsRef = collection(db, COLLECTIONS.QUESTIONS);
    let q = query(questionsRef);

    if (categoryId !== undefined) {
      q = query(questionsRef, where('category_id', '==', categoryId));
    }

    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
      id: parseInt(doc.id) || Date.now(),
      ...doc.data()
    } as QuizQuestion));
  } catch (error) {
    console.error('Error getting questions:', error);
    return [];
  }
};

export const addQuizQuestion = async (question: Omit<QuizQuestion, 'id'>): Promise<QuizQuestion> => {
  try {
    const questionsRef = collection(db, COLLECTIONS.QUESTIONS);
    const docRef = await addDoc(questionsRef, question);

    return {
      id: parseInt(docRef.id) || Date.now(),
      ...question
    };
  } catch (error) {
    console.error('Error adding quiz question:', error);
    throw error;
  }
};

export const addQuestionsBatch = async (questions: Omit<QuizQuestion, 'id'>[]): Promise<void> => {
  try {
    const batch = writeBatch(db);
    const questionsRef = collection(db, COLLECTIONS.QUESTIONS);

    questions.forEach(question => {
      const docRef = doc(questionsRef);
      batch.set(docRef, question);
    });

    await batch.commit();
  } catch (error) {
    console.error('Error adding questions batch:', error);
    throw error;
  }
};

export const importQuestions = async (questionsData: QuizImportData[]): Promise<number> => {
  try {
    // Get all categories
    const categories = await getQuizCategories();

    const batch = writeBatch(db);
    const questionsRef = collection(db, COLLECTIONS.QUESTIONS);

    for (const qData of questionsData) {
      // Find or create category
      let category = categories.find(c => c.name === qData.category);

      if (!category) {
        // Create new category
        category = await addQuizCategory({
          name: qData.category,
          description: `Auto-generated category for ${qData.category}`
        });
        categories.push(category);
      }

      // Build options array
      const options: QuizOption[] = [
        { text: qData.option1 },
        { text: qData.option2 }
      ];

      if (qData.option3) options.push({ text: qData.option3 });
      if (qData.option4) options.push({ text: qData.option4 });

      // Create question
      const question: Omit<QuizQuestion, 'id'> = {
        category_id: category.id,
        question_text: qData.question_text,
        question_image_url: qData.question_image_url,
        type: qData.type,
        options,
        correct_answer: qData.correct_answer,
        difficulty: qData.difficulty || 'medium'
      };

      const docRef = doc(questionsRef);
      batch.set(docRef, question);
    }

    await batch.commit();
    return questionsData.length;
  } catch (error) {
    console.error('Error importing questions:', error);
    throw error;
  }
};

// ============================================================================
// QUIZ RESULTS MANAGEMENT
// ============================================================================

export const getQuizResults = async (): Promise<QuizResult[]> => {
  try {
    const resultsRef = collection(db, COLLECTIONS.QUIZ_RESULTS);
    const snapshot = await getDocs(resultsRef);

    return snapshot.docs.map(doc => ({
      id: parseInt(doc.id) || Date.now(),
      ...doc.data()
    } as QuizResult));
  } catch (error) {
    console.error('Error getting quiz results:', error);
    return [];
  }
};

export const addQuizResult = async (result: QuizResultData): Promise<QuizResult> => {
  try {
    const resultsRef = collection(db, COLLECTIONS.QUIZ_RESULTS);
    const docRef = await addDoc(resultsRef, result);

    return {
      id: parseInt(docRef.id) || Date.now(),
      ...result
    };
  } catch (error) {
    console.error('Error adding quiz result:', error);
    throw error;
  }
};

// ============================================================================
// STUDY MATERIALS MANAGEMENT
// ============================================================================

export const getStudyMaterials = async (): Promise<StudyMaterial[]> => {
  try {
    const materialsRef = collection(db, COLLECTIONS.STUDY_MATERIALS);
    const snapshot = await getDocs(materialsRef);

    return snapshot.docs.map(doc => ({
      id: parseInt(doc.id) || Date.now(),
      ...doc.data()
    } as StudyMaterial));
  } catch (error) {
    console.error('Error getting study materials:', error);
    return [];
  }
};

export const addStudyMaterial = async (material: Omit<StudyMaterial, 'id'>): Promise<StudyMaterial> => {
  try {
    const materialsRef = collection(db, COLLECTIONS.STUDY_MATERIALS);
    const docRef = await addDoc(materialsRef, {
      ...material,
      createdAt: new Date().toISOString()
    });

    return {
      id: parseInt(docRef.id) || Date.now(),
      ...material
    };
  } catch (error) {
    console.error('Error adding study material:', error);
    throw error;
  }
};

export const deleteStudyMaterial = async (id: number): Promise<void> => {
  try {
    const materialRef = doc(db, COLLECTIONS.STUDY_MATERIALS, id.toString());
    await deleteDoc(materialRef);
  } catch (error) {
    console.error('Error deleting study material:', error);
    throw error;
  }
};

// ============================================================================
// EXPORT API OBJECT (Compatible with mockApi interface)
// ============================================================================

export const api = {
  // Users
  getUsers,
  getUserByEmail,
  findUserByName,
  addUser,
  updateUserRole,

  // Components
  getComponents,
  getComponent,
  addComponent,
  updateComponent,
  deleteComponent,
  importComponents,

  // Quiz Categories
  getQuizCategories,
  addQuizCategory,
  updateQuizCategory,
  deleteQuizCategory,

  // Quiz Questions
  getQuestions,
  addQuizQuestion,
  addQuestionsBatch,
  importQuestions,

  // Quiz Results
  getQuizResults,
  addQuizResult,

  // Study Materials
  getStudyMaterials,
  addStudyMaterial,
  deleteStudyMaterial,
};

export default api;
