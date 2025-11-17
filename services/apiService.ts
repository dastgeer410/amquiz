import { 
    ComponentData, 
    ComponentImportData, 
    User, 
    QuizQuestion, 
    QuizCategory, 
    QuizResultData, 
    QuizResult,
    StudyMaterial,
    QuizImportData,
    AuditLog,
} from '../types';

// --- IN-MEMORY MOCK DATABASE ---

const now = new Date().toISOString();

let components: ComponentData[] = [
    { id: 1, item_code: 'F1', name: 'MCB 25A, 2 POLE', category: 'MCB', panel: 'H01', manufacturer: 'Siemens', part_number: '5SY62257CC', rating: '25A', technical_specs: '2P, 6kA', physical_image_url: 'https://i.imgur.com/3h2kL4v.jpeg', created_at: now, updated_at: now },
    { id: 2, item_code: 'K1', name: 'Contactor Relay', category: 'Relay', panel: 'H01', manufacturer: 'Schneider', part_number: 'CAD32BD', rating: '24VDC', created_at: now, updated_at: now },
    { id: 3, item_code: 'T1', name: 'Current Transformer', category: 'Current Transformer', panel: 'H02', manufacturer: 'ABB', part_number: 'CT-MAX', rating: '100/5A', created_at: now, updated_at: now },
    { id: 4, item_code: 'PB1', name: 'Push Button Green', category: 'Switch', panel: 'H01', manufacturer: 'Siemens', created_at: now, updated_at: now },
];

let users: User[] = [
    { id: 1, name: 'Admin User', email: 'admin@example.com', password: 'admin', role: 'admin' },
    { id: 2, name: 'Test User', email: 'user@example.com', password: 'user', role: 'user' },
    { id: 3, name: 'dusty', email: 'dusty@example.com', password: '1234', role: 'user' },
    { id: 4, name: 'saul', email: 'saul@example.com', password: '1233', role: 'user' },
    { id: 5, name: 'addy', email: 'addy@example.com', password: '1244', role: 'user' },
    { id: 6, name: 'shaz', email: 'shaz@example.com', password: '1212', role: 'user' },
    { id: 7, name: 'Shahid', email: 'shahid@example.com', password: '1231', role: 'user' },
    { id: 8, name: 'mir max', email: 'mirmax@example.com', password: '1243', role: 'user' },
    { id: 9, name: 'Fahad', email: 'fahad@example.com', password: '8989', role: 'user' },
    { id: 10, name: 'haris', email: 'haris@example.com', password: '7894', role: 'user' },
    { id: 11, name: 'Rashid', email: 'rashid@example.com', password: '5656', role: 'user' },
    { id: 12, name: 'hazz', email: 'hazz@example.com', password: '8975', role: 'user' },
    { id: 13, name: 'sherry', email: 'sherry@example.com', password: '5623', role: 'user' },
    { id: 14, name: 'gdusty', email: 'gdusty@advancedmechanix.com', password: '12345678', role: 'admin' },
];

let quizCategories: QuizCategory[] = [
    { id: 1, name: 'MCB', description: 'Miniature Circuit Breakers' },
    { id: 2, name: 'Relay', description: 'Relays and Contactors' },
    { id: 3, name: 'Safety', description: 'General Safety Procedures' },
];

let questions: QuizQuestion[] = [
    { id: 1, category_id: 1, question_text: 'What does MCB stand for?', type: 'multiple_choice', options: [{text: 'Miniature Circuit Breaker'}, {text: 'Main Circuit Board'}, {text: 'Multi-Core Bus'}], correct_answer: 'Miniature Circuit Breaker', difficulty: 'easy' },
    { id: 2, category_id: 2, question_text: 'A relay uses an electromagnet to operate a switch.', type: 'true_false', options: [{text: 'True'}, {text: 'False'}], correct_answer: 'True', difficulty: 'easy' },
    { id: 3, category_id: 1, question_text: 'For component F1, what is its current rating?', type: 'multiple_choice', options: [{text: '20A'}, {text: '25A'}, {text: '30A'}], correct_answer: '25A', difficulty: 'medium' },
];

let quizResults: QuizResult[] = [
    { id: 1, userId: 2, userName: 'Test User', quizDate: new Date(Date.now() - 86400000).toISOString(), score: 2, totalQuestions: 3, percentage: 67, categories: ['MCB', 'Relay'] },
];

let studyMaterials: StudyMaterial[] = [
    { id: 1, name: 'Safety Manual.docx', type: 'word', content: 'data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,UEsDBBQAAAAIA...', createdAt: now }
];

let auditLogs: AuditLog[] = [];

const getNextId = (arr: {id: number}[]) => arr.length > 0 ? Math.max(...arr.map(item => item.id)) + 1 : 1;

const simulateNetwork = () => new Promise(res => setTimeout(res, Math.random() * 200 + 50));

const deepClone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

const addAuditLog = (admin: User, targetUser: User, action: string) => {
    const newLog: AuditLog = {
        id: getNextId(auditLogs),
        timestamp: new Date().toISOString(),
        adminId: admin.id,
        adminName: admin.name,
        targetUserId: targetUser.id,
        targetUserName: targetUser.name,
        action,
    };
    auditLogs.push(newLog);
};


// --- API IMPLEMENTATION ---

export const api = {
    // Component API
    getComponents: async (): Promise<ComponentData[]> => {
        await simulateNetwork();
        return deepClone(components);
    },
    getComponent: async (id: number): Promise<ComponentData | null> => {
        await simulateNetwork();
        const component = components.find(c => c.id === id) || null;
        return deepClone(component);
    },
    addComponent: async (data: Omit<ComponentData, 'id'>): Promise<ComponentData> => {
        await simulateNetwork();
        const newComponent: ComponentData = { ...data, id: getNextId(components), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
        components.push(newComponent);
        return deepClone(newComponent);
    },
    updateComponent: async (id: number, data: Partial<ComponentData>): Promise<ComponentData> => {
        await simulateNetwork();
        let componentToUpdate = components.find(c => c.id === id);
        if (!componentToUpdate) throw new Error('Component not found');
        componentToUpdate = Object.assign(componentToUpdate, { ...data, updated_at: new Date().toISOString() });
        return deepClone(componentToUpdate);
    },
    deleteComponent: async (id: number): Promise<null> => {
        await simulateNetwork();
        components = components.filter(c => c.id !== id);
        return null;
    },
    importComponents: async (data: ComponentImportData[]): Promise<{ count: number }> => {
        await simulateNetwork();
        let currentId = getNextId(components);
        const newComponents: ComponentData[] = data.map(item => ({
            ...item,
            id: currentId++,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }));
        components.push(...newComponents);
        return { count: newComponents.length };
    },
    deleteComponents: async (ids: number[]): Promise<null> => {
        await simulateNetwork();
        const idsToDelete = new Set(ids);
        components = components.filter(c => !idsToDelete.has(c.id));
        return null;
    },

    // User API
    getUsers: async (): Promise<User[]> => {
        await simulateNetwork();
        return deepClone(users);
    },
    getUserByEmail: async (email: string): Promise<User | null> => {
        await simulateNetwork();
        const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
        return deepClone(user);
    },
    findUserByName: async (name: string): Promise<User | null> => {
        await simulateNetwork();
        const user = users.find(u => u.name.toLowerCase() === name.trim().toLowerCase()) || null;
        return deepClone(user);
    },
    addUser: async (data: Omit<User, 'id'>, admin?: User): Promise<User> => {
        await simulateNetwork();
        const newUser: User = { ...data, id: getNextId(users) };
        users.push(newUser);

        if (admin) { // Log only if an admin is performing the action
            addAuditLog(admin, newUser, `Created new user (${data.role})`);
        }
        
        return deepClone(newUser);
    },
    updateUserRole: async (id: number, role: 'admin' | 'user', admin: User): Promise<User> => {
        await simulateNetwork();
        const user = users.find(u => u.id === id);
        if (!user) throw new Error('User not found');
        const oldRole = user.role;
        user.role = role;

        if (oldRole !== role) {
            addAuditLog(admin, user, `Changed role from '${oldRole}' to '${role}'`);
        }
        
        return deepClone(user);
    },
    deleteUser: async (id: number, admin: User): Promise<null> => {
        await simulateNetwork();
        const userToDelete = users.find(u => u.id === id);
        if (!userToDelete) throw new Error('User not found');
        
        addAuditLog(admin, userToDelete, 'Deleted user');
        users = users.filter(u => u.id !== id);
        
        return null;
    },
    
    // Quiz Question API
    getQuestions: async (): Promise<QuizQuestion[]> => {
        await simulateNetwork();
        return deepClone(questions);
    },
    addQuizQuestion: async (data: Omit<QuizQuestion, 'id'>): Promise<QuizQuestion> => {
        await simulateNetwork();
        const newQuestion: QuizQuestion = { ...data, id: getNextId(questions) };
        questions.push(newQuestion);
        return deepClone(newQuestion);
    },
    deleteQuizQuestion: async (id: number): Promise<null> => {
        await simulateNetwork();
        questions = questions.filter(q => q.id !== id);
        return null;
    },
    importQuestions: async (data: QuizImportData[]): Promise<{ count: number }> => {
        await simulateNetwork();
        let currentId = getNextId(questions);
        const categoryMap = new Map(quizCategories.map(c => [c.name.toLowerCase(), c.id]));
        
        const newQuestions: QuizQuestion[] = data.map(item => {
            const options = [];
            if(item.option1) options.push({ text: item.option1 });
            if(item.option2) options.push({ text: item.option2 });
            if(item.option3) options.push({ text: item.option3 });
            if(item.option4) options.push({ text: item.option4 });

            let correctAnswer = item.correct_answer;
            if (item.correct_answer.startsWith('option')) {
                const optKey = item.correct_answer as keyof QuizImportData;
                correctAnswer = item[optKey] as string;
            }

            return {
                id: currentId++,
                category_id: categoryMap.get(item.category.toLowerCase())!,
                question_text: item.question_text,
                question_image_url: item.question_image_url,
                type: item.type,
                options: options,
                correct_answer: correctAnswer,
                difficulty: item.difficulty || 'medium'
            };
        });
        questions.push(...newQuestions);
        return { count: newQuestions.length };
    },
    addQuestionsBatch: async (data: Omit<QuizQuestion, 'id'>[]): Promise<{ count: number }> => {
        await simulateNetwork();
        let currentId = getNextId(questions);
        const newQuestions: QuizQuestion[] = data.map(q => ({ ...q, id: currentId++ }));
        questions.push(...newQuestions);
        return { count: newQuestions.length };
    },

    // Quiz Category API
    getQuizCategories: async (): Promise<QuizCategory[]> => {
        await simulateNetwork();
        return deepClone(quizCategories);
    },
    addQuizCategory: async (data: Omit<QuizCategory, 'id'>): Promise<QuizCategory> => {
        await simulateNetwork();
        const newCategory: QuizCategory = { ...data, id: getNextId(quizCategories) };
        quizCategories.push(newCategory);
        return deepClone(newCategory);
    },
    updateQuizCategory: async (id: number, data: Partial<QuizCategory>): Promise<QuizCategory> => {
        await simulateNetwork();
        let category = quizCategories.find(c => c.id === id);
        if (!category) throw new Error('Category not found');
        category = Object.assign(category, data);
        return deepClone(category);
    },
    deleteQuizCategory: async (id: number): Promise<null> => {
        await simulateNetwork();
        quizCategories = quizCategories.filter(c => c.id !== id);
        questions = questions.filter(q => q.category_id !== id);
        return null;
    },
    
    // Quiz Result API
    getQuizResults: async (): Promise<QuizResult[]> => {
        await simulateNetwork();
        return deepClone(quizResults);
    },
    addQuizResult: async (data: QuizResultData): Promise<QuizResult> => {
        await simulateNetwork();
        const newResult: QuizResult = { ...data, id: getNextId(quizResults) };
        quizResults.push(newResult);
        return deepClone(newResult);
    },

    // Study Material API
    getStudyMaterials: async (): Promise<StudyMaterial[]> => {
        await simulateNetwork();
        return deepClone(studyMaterials);
    },
    addStudyMaterial: async (data: Omit<StudyMaterial, 'id'>): Promise<StudyMaterial> => {
        await simulateNetwork();
        const newMaterial: StudyMaterial = { ...data, id: getNextId(studyMaterials), createdAt: new Date().toISOString() };
        studyMaterials.push(newMaterial);
        return deepClone(newMaterial);
    },
    deleteStudyMaterial: async (id: number): Promise<null> => {
        await simulateNetwork();
        studyMaterials = studyMaterials.filter(m => m.id !== id);
        return null;
    },

    // Audit Log API
    getAuditLogs: async (): Promise<AuditLog[]> => {
        await simulateNetwork();
        // Return most recent logs first
        return deepClone(auditLogs).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },
};