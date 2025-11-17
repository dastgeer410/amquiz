import { supabase } from '../config/supabase';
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
  QuizOption
} from '../types';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Upload file to Supabase Storage
 */
export const uploadFile = async (
  file: File,
  bucket: string,
  path: string
): Promise<string> => {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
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
  bucket: string,
  path: string
): Promise<string> => {
  try {
    // Convert base64 to blob
    const response = await fetch(base64Data);
    const blob = await response.blob();

    const filePath = `${path}/${filename}`;
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, blob, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading base64:', error);
    throw error;
  }
};

/**
 * Delete file from Supabase Storage
 */
export const deleteFile = async (url: string, bucket: string): Promise<void> => {
  try {
    // Extract path from URL
    const urlObj = new URL(url);
    const path = urlObj.pathname.split(`/${bucket}/`)[1];

    if (path) {
      await supabase.storage
        .from(bucket)
        .remove([path]);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
    // Don't throw - file might already be deleted
  }
};

// ============================================================================
// DATABASE INITIALIZATION
// ============================================================================

/**
 * Initialize database (check if admin exists)
 */
export const initDB = async (): Promise<void> => {
  try {
    // Check if any users exist
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);

    if (error) {
      console.error('Error checking database:', error);
    }

    // Database is already set up via SQL script
    console.log('Database initialized');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

// ============================================================================
// USER MANAGEMENT
// ============================================================================

export const getUsers = async (): Promise<User[]> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(user => ({
      id: Date.now(), // Not used in Supabase (uses UUID)
      name: user.name,
      email: user.email,
      role: user.role
    }));
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw error;
    }

    return {
      id: Date.now(),
      name: data.name,
      email: data.email,
      role: data.role
    };
  } catch (error) {
    console.error('Error getting user by email:', error);
    return null;
  }
};

export const findUserByName = async (name: string): Promise<User | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('name', name)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return {
      id: Date.now(),
      name: data.name,
      email: data.email,
      role: data.role
    };
  } catch (error) {
    console.error('Error finding user by name:', error);
    return null;
  }
};

export const addUser = async (user: Omit<User, 'id'>): Promise<User> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([{
        name: user.name,
        email: user.email,
        role: user.role
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: Date.now(),
      ...user
    };
  } catch (error) {
    console.error('Error adding user:', error);
    throw error;
  }
};

export const updateUserRole = async (userId: number, role: 'admin' | 'user'): Promise<void> => {
  try {
    // Note: userId is not used with Supabase UUID, use current user's ID instead
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('No authenticated user');

    const { error } = await supabase
      .from('users')
      .update({ role })
      .eq('id', user.id);

    if (error) throw error;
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
    const { data, error } = await supabase
      .from('components')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(comp => ({
      ...comp,
      created_at: comp.created_at,
      updated_at: comp.updated_at
    }));
  } catch (error) {
    console.error('Error getting components:', error);
    return [];
  }
};

export const getComponent = async (id: number): Promise<ComponentData | null> => {
  try {
    const { data, error } = await supabase
      .from('components')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error getting component:', error);
    return null;
  }
};

export const addComponent = async (component: ComponentImportData): Promise<ComponentData> => {
  try {
    const { data, error } = await supabase
      .from('components')
      .insert([component])
      .select()
      .single();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Error adding component:', error);
    throw error;
  }
};

export const updateComponent = async (id: number, component: Partial<ComponentData>): Promise<void> => {
  try {
    const { error } = await supabase
      .from('components')
      .update(component)
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating component:', error);
    throw error;
  }
};

export const deleteComponent = async (id: number): Promise<void> => {
  try {
    // Get component to delete associated files
    const component = await getComponent(id);

    if (component) {
      // Delete associated images from storage
      const imageUrls = [
        component.schematic_image_url,
        component.physical_image_url,
        component.pinout_image_url
      ].filter(Boolean);

      for (const url of imageUrls) {
        try {
          await deleteFile(url as string, 'components');
        } catch (error) {
          console.log('Could not delete image:', url);
        }
      }
    }

    const { error } = await supabase
      .from('components')
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting component:', error);
    throw error;
  }
};

export const importComponents = async (components: ComponentImportData[]): Promise<number> => {
  try {
    const { data, error } = await supabase
      .from('components')
      .insert(components)
      .select();

    if (error) throw error;

    return data?.length || 0;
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
    const { data, error } = await supabase
      .from('quiz_categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting quiz categories:', error);
    return [];
  }
};

export const addQuizCategory = async (category: Omit<QuizCategory, 'id'>): Promise<QuizCategory> => {
  try {
    const { data, error } = await supabase
      .from('quiz_categories')
      .insert([category])
      .select()
      .single();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Error adding quiz category:', error);
    throw error;
  }
};

export const updateQuizCategory = async (id: number, category: Partial<QuizCategory>): Promise<void> => {
  try {
    const { error } = await supabase
      .from('quiz_categories')
      .update(category)
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating quiz category:', error);
    throw error;
  }
};

export const deleteQuizCategory = async (id: number): Promise<void> => {
  try {
    // Delete all questions in this category (handled by CASCADE)
    const { error } = await supabase
      .from('quiz_categories')
      .delete()
      .eq('id', id);

    if (error) throw error;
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
    let query = supabase
      .from('questions')
      .select('*');

    if (categoryId !== undefined) {
      query = query.eq('category_id', categoryId);
    }

    const { data, error } = await query.order('id', { ascending: true });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting questions:', error);
    return [];
  }
};

export const addQuizQuestion = async (question: Omit<QuizQuestion, 'id'>): Promise<QuizQuestion> => {
  try {
    const { data, error } = await supabase
      .from('questions')
      .insert([question])
      .select()
      .single();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Error adding quiz question:', error);
    throw error;
  }
};

export const addQuestionsBatch = async (questions: Omit<QuizQuestion, 'id'>[]): Promise<void> => {
  try {
    const { error } = await supabase
      .from('questions')
      .insert(questions);

    if (error) throw error;
  } catch (error) {
    console.error('Error adding questions batch:', error);
    throw error;
  }
};

export const importQuestions = async (questionsData: QuizImportData[]): Promise<number> => {
  try {
    // Get all categories
    const categories = await getQuizCategories();

    const questionsToInsert: Omit<QuizQuestion, 'id'>[] = [];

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
      questionsToInsert.push({
        category_id: category.id,
        question_text: qData.question_text,
        question_image_url: qData.question_image_url,
        type: qData.type,
        options,
        correct_answer: qData.correct_answer,
        difficulty: qData.difficulty || 'medium'
      });
    }

    const { data, error } = await supabase
      .from('questions')
      .insert(questionsToInsert)
      .select();

    if (error) throw error;

    return data?.length || 0;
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
    const { data, error } = await supabase
      .from('quiz_results')
      .select('*')
      .order('quiz_date', { ascending: false });

    if (error) throw error;

    return (data || []).map(result => ({
      id: result.id,
      userId: Date.now(), // Convert UUID to number for compatibility
      userName: result.user_name,
      quizDate: result.quiz_date,
      score: result.score,
      totalQuestions: result.total_questions,
      percentage: result.percentage,
      categories: result.categories
    }));
  } catch (error) {
    console.error('Error getting quiz results:', error);
    return [];
  }
};

export const addQuizResult = async (result: QuizResultData): Promise<QuizResult> => {
  try {
    // Get current user ID
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('No authenticated user');

    const { data, error } = await supabase
      .from('quiz_results')
      .insert([{
        user_id: user.id,
        user_name: result.userName,
        quiz_date: result.quizDate,
        score: result.score,
        total_questions: result.totalQuestions,
        percentage: result.percentage,
        categories: result.categories
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      userId: Date.now(),
      userName: data.user_name,
      quizDate: data.quiz_date,
      score: data.score,
      totalQuestions: data.total_questions,
      percentage: data.percentage,
      categories: data.categories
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
    const { data, error } = await supabase
      .from('study_materials')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(material => ({
      id: material.id,
      name: material.name,
      type: material.type,
      content: material.content,
      createdAt: material.created_at
    }));
  } catch (error) {
    console.error('Error getting study materials:', error);
    return [];
  }
};

export const addStudyMaterial = async (material: Omit<StudyMaterial, 'id'>): Promise<StudyMaterial> => {
  try {
    const { data, error } = await supabase
      .from('study_materials')
      .insert([{
        name: material.name,
        type: material.type,
        content: material.content
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.name,
      type: data.type,
      content: data.content,
      createdAt: data.created_at
    };
  } catch (error) {
    console.error('Error adding study material:', error);
    throw error;
  }
};

export const deleteStudyMaterial = async (id: number): Promise<void> => {
  try {
    const { error } = await supabase
      .from('study_materials')
      .delete()
      .eq('id', id);

    if (error) throw error;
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
