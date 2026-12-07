
import React, { useEffect, useMemo, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';

import {
  onValue,
  ref,
  set,
  update,
  push,
  remove,
} from 'firebase/database';

import { auth, db } from './firebase';

// ========================================
// COLORS
// ========================================

const C = {
  bg: '#10121b',
  panel: '#1b1e2b',
  panel2: '#222538',
  line: '#303347',
  text: '#f4f3fa',
  muted: '#999caf',
  purple: '#a99aff',
  green: '#5bd6aa',
  red: '#ff927d',
};

// ========================================
// TRANSLATIONS
// ========================================

const I18N = {
  ru: {
    language: 'Язык',
    login: 'Войти',
    register: 'Регистрация',
    welcome: 'С возвращением!',
    createAccount: 'Создать аккаунт',
    loginDescription: 'Войдите, чтобы управлять своими финансами.',
    registerDescription: 'Создайте аккаунт FINORA.',
    name: 'Ваше имя',
    email: 'Электронная почта',
    password: 'Пароль (минимум 6 символов)',
    signIn: 'Войти в аккаунт',
    create: 'Создать аккаунт',
    switchRegister: 'Создать новый аккаунт',
    switchLogin: 'У меня уже есть аккаунт',
    forgot: 'Забыли пароль?',
    overview: 'Обзор',
    add: 'Добавить',
    history: 'История',
    budget: 'Бюджет',
    profile: 'Профиль',
    hello: 'Здравствуйте',
    logout: 'Выйти',
    balance: 'ОБЩИЙ БАЛАНС',
    balanceDescription: 'Доходы минус расходы за всё время',
    incomeMonth: 'Доходы за месяц',
    expenseMonth: 'Расходы за месяц',
    monthlyBudget: 'Месячный бюджет',
    remaining: 'Осталось',
    limitReached: 'Лимит бюджета достигнут',
    recent: 'Последние операции',
    noTransactions: 'Операций пока нет. Добавьте первую.',
    newTransaction: 'Новая операция',
    expense: 'Расход',
    income: 'Доход',
    description: 'Название операции',
    amount: 'Сумма',
    category: 'Категория',
    saveTransaction: 'Сохранить операцию',
    allTransactions: 'Все операции',
    noHistory: 'История пока пуста.',
    budgetDescription: 'Укажите максимальную сумму расходов на месяц.',
    saveBudget: 'Сохранить бюджет',
    currentSpending: 'Текущие расходы',
    profileDescription: 'Управляйте информацией своего аккаунта.',
    editName: 'Изменить имя',
    saveProfile: 'Сохранить профиль',
    resetPassword: 'Сбросить пароль',
    resetDescription: 'На вашу почту будет отправлена ссылка для смены пароля.',
    emailReadonly: 'Почта аккаунта',
    languageSaved: 'Язык сохранён',
    saved: 'Сохранено',
    transactionSaved: 'Операция сохранена. Она появится и на сайте.',
    budgetSaved: 'Месячный бюджет обновлён.',
    profileSaved: 'Профиль успешно обновлён.',
    passwordSent: 'Письмо для сброса пароля отправлено.',
    passwordError: 'Не удалось отправить письмо.',
    fillFields: 'Заполните все необходимые поля.',
    invalidAmount: 'Укажите название и сумму больше нуля.',
    invalidBudget: 'Введите бюджет больше нуля.',
    wait: 'Подождите...',
    error: 'Ошибка',
    cancel: 'Отмена',
    delete: 'Удалить',
    deleteQuestion: 'Удалить операцию?',
    deleteDescription: 'Это действие нельзя отменить.',
    operationDeleted: 'Операция удалена.',
    footer: 'FINORA · Ваши данные синхронизируются с сайтом.',
    settings: 'Настройки',
    account: 'Аккаунт',
    nameRequired: 'Имя должно содержать минимум 2 символа.',
    invalidEmail: 'Введите корректную электронную почту.',
    checkInternet: 'Проверьте подключение к интернету.',
    passwordEmail: 'Проверьте почту и папку «Спам».',
    noAccount: 'Аккаунт с такой почтой не найден.',
    tooManyRequests: 'Слишком много попыток. Попробуйте позже.',
    passwordResetTitle: 'Сброс пароля',
    transactionType: 'Тип операции',
    currency: '₸',
  },

  kz: {
    language: 'Тіл',
    login: 'Кіру',
    register: 'Тіркелу',
    welcome: 'Қайта қош келдіңіз!',
    createAccount: 'Аккаунт құру',
    loginDescription: 'Қаржыңызды басқару үшін кіріңіз.',
    registerDescription: 'FINORA аккаунтын жасаңыз.',
    name: 'Атыңыз',
    email: 'Электрондық пошта',
    password: 'Құпия сөз (кемінде 6 таңба)',
    signIn: 'Аккаунтқа кіру',
    create: 'Аккаунт құру',
    switchRegister: 'Жаңа аккаунт құру',
    switchLogin: 'Менде аккаунт бар',
    forgot: 'Құпия сөзді ұмыттыңыз ба?',
    overview: 'Шолу',
    add: 'Қосу',
    history: 'Тарих',
    budget: 'Бюджет',
    profile: 'Профиль',
    hello: 'Сәлеметсіз бе',
    logout: 'Шығу',
    balance: 'ЖАЛПЫ БАЛАНС',
    balanceDescription: 'Барлық кірістер мен шығыстар',
    incomeMonth: 'Айлық кіріс',
    expenseMonth: 'Айлық шығыс',
    monthlyBudget: 'Айлық бюджет',
    remaining: 'Қалды',
    limitReached: 'Бюджет шегіне жетті',
    recent: 'Соңғы операциялар',
    noTransactions: 'Операциялар жоқ. Біріншісін қосыңыз.',
    newTransaction: 'Жаңа операция',
    expense: 'Шығыс',
    income: 'Кіріс',
    description: 'Операция атауы',
    amount: 'Сома',
    category: 'Санат',
    saveTransaction: 'Операцияны сақтау',
    allTransactions: 'Барлық операциялар',
    noHistory: 'Тарих әзірге бос.',
    budgetDescription: 'Айлық шығындардың ең жоғары сомасын көрсетіңіз.',
    saveBudget: 'Бюджетті сақтау',
    currentSpending: 'Ағымдағы шығындар',
    profileDescription: 'Аккаунт ақпаратыңызды басқарыңыз.',
    editName: 'Атын өзгерту',
    saveProfile: 'Профильді сақтау',
    resetPassword: 'Құпия сөзді қалпына келтіру',
    resetDescription: 'Электрондық поштаңызға құпия сөзді өзгерту сілтемесі жіберіледі.',
    emailReadonly: 'Аккаунт поштасы',
    languageSaved: 'Тіл сақталды',
    saved: 'Сақталды',
    transactionSaved: 'Операция сақталды. Ол сайтта да пайда болады.',
    budgetSaved: 'Айлық бюджет жаңартылды.',
    profileSaved: 'Профиль сәтті жаңартылды.',
    passwordSent: 'Құпия сөзді қалпына келтіру хаты жіберілді.',
    passwordError: 'Хатты жіберу мүмкін болмады.',
    fillFields: 'Қажетті өрістерді толтырыңыз.',
    invalidAmount: 'Атау мен нөлден үлкен соманы көрсетіңіз.',
    invalidBudget: 'Нөлден үлкен бюджет енгізіңіз.',
    wait: 'Күте тұрыңыз...',
    error: 'Қате',
    cancel: 'Бас тарту',
    delete: 'Жою',
    deleteQuestion: 'Операцияны жою керек пе?',
    deleteDescription: 'Бұл әрекетті қайтару мүмкін емес.',
    operationDeleted: 'Операция жойылды.',
    footer: 'FINORA · Деректеріңіз сайтпен синхрондалады.',
    settings: 'Баптаулар',
    account: 'Аккаунт',
    nameRequired: 'Атыңыз кемінде 2 таңбадан тұруы керек.',
    invalidEmail: 'Дұрыс электрондық пошта енгізіңіз.',
    checkInternet: 'Интернет байланысын тексеріңіз.',
    passwordEmail: 'Поштаңызды және Спам қалтасын тексеріңіз.',
    noAccount: 'Мұндай поштаға тіркелген аккаунт табылмады.',
    tooManyRequests: 'Тым көп әрекет. Кейінірек қайталап көріңіз.',
    passwordResetTitle: 'Құпия сөзді қалпына келтіру',
    transactionType: 'Операция түрі',
    currency: '₸',
  },

  en: {
    language: 'Language',
    login: 'Login',
    register: 'Register',
    welcome: 'Welcome back!',
    createAccount: 'Create account',
    loginDescription: 'Sign in to manage your finances.',
    registerDescription: 'Create your FINORA account.',
    name: 'Your name',
    email: 'Email address',
    password: 'Password (at least 6 characters)',
    signIn: 'Sign in',
    create: 'Create account',
    switchRegister: 'Create a new account',
    switchLogin: 'I already have an account',
    forgot: 'Forgot password?',
    overview: 'Overview',
    add: 'Add',
    history: 'History',
    budget: 'Budget',
    profile: 'Profile',
    hello: 'Hello',
    logout: 'Sign out',
    balance: 'TOTAL BALANCE',
    balanceDescription: 'All-time income minus expenses',
    incomeMonth: 'Income this month',
    expenseMonth: 'Expenses this month',
    monthlyBudget: 'Monthly budget',
    remaining: 'Remaining',
    limitReached: 'Budget limit reached',
    recent: 'Recent activity',
    noTransactions: 'No transactions yet. Add your first one.',
    newTransaction: 'New transaction',
    expense: 'Expense',
    income: 'Income',
    description: 'Transaction description',
    amount: 'Amount',
    category: 'Category',
    saveTransaction: 'Save transaction',
    allTransactions: 'All transactions',
    noHistory: 'No history yet.',
    budgetDescription: 'Set your maximum monthly spending amount.',
    saveBudget: 'Save budget',
    currentSpending: 'Current spending',
    profileDescription: 'Manage your account information.',
    editName: 'Edit name',
    saveProfile: 'Save profile',
    resetPassword: 'Reset password',
    resetDescription: 'A password reset link will be sent to your email.',
    emailReadonly: 'Account email',
    languageSaved: 'Language saved',
    saved: 'Saved',
    transactionSaved: 'Transaction saved. It will also appear on the website.',
    budgetSaved: 'Monthly budget updated.',
    profileSaved: 'Profile successfully updated.',
    passwordSent: 'Password reset email sent.',
    passwordError: 'Could not send the email.',
    fillFields: 'Please fill in all required fields.',
    invalidAmount: 'Enter a description and an amount greater than zero.',
    invalidBudget: 'Enter a budget greater than zero.',
    wait: 'Please wait...',
    error: 'Error',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteQuestion: 'Delete transaction?',
    deleteDescription: 'This action cannot be undone.',
    operationDeleted: 'Transaction deleted.',
    footer: 'FINORA · Your data syncs with the website.',
    settings: 'Settings',
    account: 'Account',
    nameRequired: 'Name must contain at least 2 characters.',
    invalidEmail: 'Enter a valid email address.',
    checkInternet: 'Check your internet connection.',
    passwordEmail: 'Check your inbox and spam folder.',
    noAccount: 'No account found with this email.',
    tooManyRequests: 'Too many attempts. Try again later.',
    passwordResetTitle: 'Password reset',
    transactionType: 'Transaction type',
    currency: '₸',
  },
};

// ========================================
// HELPERS
// ========================================

const today = () => new Date().toISOString().slice(0, 10);

const money = (n, lang) => {
  const locale = lang === 'kz' ? 'kk-KZ' : lang === 'en' ? 'en-US' : 'ru-RU';

  return (
    new Intl.NumberFormat(locale, {
      maximumFractionDigits: 2,
    }).format(Number(n) || 0) + ' ₸'
  );
};

// ========================================
// BUTTON
// ========================================

function Button({ title, onPress, secondary = false, disabled = false }) {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[
        s.button,
        secondary && s.secondary,
        disabled && { opacity: 0.6 },
      ]}
    >
      <Text style={[s.buttonText, secondary && { color: C.text }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

// ========================================
// INPUT
// ========================================

function Field({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  editable = true,
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#777b90"
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize="none"
      editable={editable}
      style={[s.input, !editable && { opacity: 0.65 }]}
    />
  );
}

// ========================================
// LANGUAGE PICKER
// ========================================

function LanguagePicker({ lang, onChange, t }) {
  const languages = [
    { id: 'ru', label: 'RU' },
    { id: 'kz', label: 'KZ' },
    { id: 'en', label: 'EN' },
  ];

  return (
    <View style={s.languageBox}>
      <Text style={s.languageTitle}>{t.language}</Text>

      <View style={s.languageButtons}>
        {languages.map(item => (
          <TouchableOpacity
            key={item.id}
            onPress={() => onChange(item.id)}
            style={[
              s.languageButton,
              lang === item.id && s.languageActive,
            ]}
          >
            <Text
              style={[
                s.languageText,
                lang === item.id && { color: C.bg },
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ========================================
// TRANSACTION ROW
// ========================================

function TransactionRow({ item, onDelete, lang, t }) {
  return (
    <View style={s.txRow}>
      <View style={{ flex: 1 }}>
        <Text style={s.txTitle}>{item.title}</Text>

        <Text style={s.muted}>
          {item.category} · {item.date}
        </Text>
      </View>

      <Text
        style={[
          s.txAmount,
          {
            color: item.kind === 'income' ? C.green : C.red,
          },
        ]}
      >
        {item.kind === 'income' ? '+' : '−'}
        {money(item.amount, lang)}
      </Text>

      <TouchableOpacity
        onPress={() => onDelete(item.id)}
        style={s.delete}
      >
        <Text style={{ color: C.red, fontSize: 20 }}>×</Text>
      </TouchableOpacity>
    </View>
  );
}

// ========================================
// MAIN APP
// ========================================

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('login');

  const [lang, setLang] = useState('ru');

  const [name, setName] = useState('');
  const [profileName, setProfileName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [transactions, setTransactions] = useState([]);
  const [budget, setBudget] = useState(250000);
  const [budgetInput, setBudgetInput] = useState('250000');

  const [tab, setTab] = useState('overview');

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [kind, setKind] = useState('expense');

  const [busy, setBusy] = useState(false);

  const t = I18N[lang] || I18N.ru;

  // ======================================
  // AUTH LISTENER
  // ======================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        setEmail(currentUser.email || '');
        setProfileName(currentUser.displayName || '');
      }
    });

    return unsubscribe;
  }, []);

  // ======================================
  // LOAD USER DATA
  // ======================================

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setProfileName('');
      return;
    }

    const base = `users/${user.uid}`;

    const unsubTx = onValue(
      ref(db, `${base}/transactions`),
      snapshot => {
        const value = snapshot.val() || {};

        const list = Object.entries(value)
          .map(([id, transaction]) => ({
            ...transaction,
            id: transaction.id || id,
          }))
          .sort((a, b) =>
            (b.date || '').localeCompare(a.date || '')
          );

        setTransactions(list);
      }
    );

    const unsubBudget = onValue(
      ref(db, `${base}/budget`),
      snapshot => {
        const value = Number(snapshot.val());

        if (value > 0) {
          setBudget(value);
          setBudgetInput(String(value));
        }
      }
    );

    const unsubProfile = onValue(
      ref(db, `${base}/profile`),
      snapshot => {
        const profile = snapshot.val() || {};

        const currentName =
          profile.name || user.displayName || '';

        setProfileName(currentName);
      }
    );

    const unsubSettings = onValue(
      ref(db, `${base}/settings/language`),
      snapshot => {
        const savedLanguage = snapshot.val();

        if (['ru', 'kz', 'en'].includes(savedLanguage)) {
          setLang(savedLanguage);
        }
      }
    );

    return () => {
      unsubTx();
      unsubBudget();
      unsubProfile();
      unsubSettings();
    };
  }, [user]);

  // ======================================
  // LANGUAGE CHANGE
  // ======================================

  async function changeLanguage(language) {
    if (!['ru', 'kz', 'en'].includes(language)) {
      return;
    }

    setLang(language);

    if (user) {
      try {
        await set(
          ref(db, `users/${user.uid}/settings/language`),
          language
        );
      } catch (error) {
        Alert.alert(I18N[language].error, error.message);
      }
    }
  }

  // ======================================
  // CALCULATIONS
  // ======================================

  const totals = useMemo(() => {
    return transactions.reduce(
      (result, transaction) => {
        result[transaction.kind] =
          (result[transaction.kind] || 0) +
          Number(transaction.amount || 0);

        return result;
      },
      { income: 0, expense: 0 }
    );
  }, [transactions]);

  const monthTotals = useMemo(() => {
    const month = today().slice(0, 7);

    return transactions
      .filter(transaction =>
        (transaction.date || '').slice(0, 7) === month
      )
      .reduce(
        (result, transaction) => {
          result[transaction.kind] =
            (result[transaction.kind] || 0) +
            Number(transaction.amount || 0);

          return result;
        },
        { income: 0, expense: 0 }
      );
  }, [transactions]);

  // ======================================
  // AUTHENTICATION
  // ======================================

  async function submitAuth() {
    if (!email.trim() || !password) {
      Alert.alert(t.error, t.fillFields);
      return;
    }

    setBusy(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (mode === 'register') {
        if (name.trim().length < 2) {
          throw new Error(t.nameRequired);
        }

        const credential = await createUserWithEmailAndPassword(
          auth,
          normalizedEmail,
          password
        );

        await updateProfile(credential.user, {
          displayName: name.trim(),
        });

        await update(
          ref(db, `users/${credential.user.uid}/profile`),
          {
            name: name.trim(),
            email: normalizedEmail,
          }
        );

        await set(
          ref(db, `users/${credential.user.uid}/settings/language`),
          lang
        );

        setProfileName(name.trim());
      } else {
        await signInWithEmailAndPassword(
          auth,
          normalizedEmail,
          password
        );
      }
    } catch (error) {
      Alert.alert(t.error, error.message);
    } finally {
      setBusy(false);
    }
  }

  // ======================================
  // PASSWORD RESET
  // ======================================

  async function resetPassword() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      Alert.alert(t.error, t.invalidEmail);
      return;
    }

    setBusy(true);

    try {
      await sendPasswordResetEmail(auth, normalizedEmail);

      Alert.alert(
        t.passwordResetTitle,
        t.passwordSent + ' ' + t.passwordEmail
      );
    } catch (error) {
      const messages = {
        'auth/invalid-email': t.invalidEmail,
        'auth/user-not-found': t.noAccount,
        'auth/too-many-requests': t.tooManyRequests,
        'auth/network-request-failed': t.checkInternet,
      };

      Alert.alert(
        t.error,
        messages[error.code] || t.passwordError
      );
    } finally {
      setBusy(false);
    }
  }

  // ======================================
  // ADD TRANSACTION
  // ======================================

  async function addTransaction() {
    const number = Number(amount.replace(',', '.'));

    if (
      !title.trim() ||
      !Number.isFinite(number) ||
      number <= 0
    ) {
      Alert.alert(t.error, t.invalidAmount);
      return;
    }

    setBusy(true);

    try {
      const listRef = ref(
        db,
        `users/${user.uid}/transactions`
      );

      const itemRef = push(listRef);

      await set(itemRef, {
        id: itemRef.key,
        title: title.trim(),
        amount: number,
        kind,
        category: category.trim() || t.category,
        date: today(),
      });

      setTitle('');
      setAmount('');
      setCategory('');

      Alert.alert(t.saved, t.transactionSaved);

    } catch (error) {
      Alert.alert(t.error, error.message);
    } finally {
      setBusy(false);
    }
  }

  // ======================================
  // SAVE BUDGET
  // ======================================

  async function saveBudget() {
    const number = Number(budgetInput.replace(',', '.'));

    if (!Number.isFinite(number) || number <= 0) {
      Alert.alert(t.error, t.invalidBudget);
      return;
    }

    setBusy(true);

    try {
      await set(
        ref(db, `users/${user.uid}/budget`),
        number
      );

      setBudget(number);

      Alert.alert(t.saved, t.budgetSaved);
    } catch (error) {
      Alert.alert(t.error, error.message);
    } finally {
      setBusy(false);
    }
  }

  // ======================================
  // DELETE TRANSACTION
  // ======================================

  function deleteTransaction(id) {
    Alert.alert(
      t.deleteQuestion,
      t.deleteDescription,
      [
        {
          text: t.cancel,
          style: 'cancel',
        },
        {
          text: t.delete,
          style: 'destructive',
          onPress: async () => {
            try {
              await remove(
                ref(
                  db,
                  `users/${user.uid}/transactions/${id}`
                )
              );

              Alert.alert(t.saved, t.operationDeleted);
            } catch (error) {
              Alert.alert(t.error, error.message);
            }
          },
        },
      ]
    );
  }

  // ======================================
  // SAVE PROFILE
  // ======================================

  async function saveProfile() {
    if (profileName.trim().length < 2) {
      Alert.alert(t.error, t.nameRequired);
      return;
    }

    setBusy(true);

    try {
      await updateProfile(auth.currentUser, {
        displayName: profileName.trim(),
      });

      await update(
        ref(db, `users/${user.uid}/profile`),
        {
          name: profileName.trim(),
          email: user.email || '',
        }
      );

      Alert.alert(t.saved, t.profileSaved);
    } catch (error) {
      Alert.alert(t.error, error.message);
    } finally {
      setBusy(false);
    }
  }

  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <SafeAreaView style={s.center}>
        <ActivityIndicator
          size="large"
          color={C.purple}
        />
      </SafeAreaView>
    );
  }

  // ======================================
  // LOGIN / REGISTER SCREEN
  // ======================================

  if (!user) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={s.authWrap}
        >
          <View style={s.logo}>
            <Text style={s.logoMark}>F</Text>
            <Text style={s.logoText}>FINORA</Text>
          </View>

          <LanguagePicker
            lang={lang}
            onChange={changeLanguage}
            t={t}
          />

          <Text style={s.h1}>
            {mode === 'login' ? t.welcome : t.createAccount}
          </Text>

          <Text style={s.muted}>
            {mode === 'login'
              ? t.loginDescription
              : t.registerDescription}
          </Text>

          {mode === 'register' && (
            <Field
              value={name}
              onChangeText={setName}
              placeholder={t.name}
            />
          )}

          <Field
            value={email}
            onChangeText={setEmail}
            placeholder={t.email}
          />

          <Field
            value={password}
            onChangeText={setPassword}
            placeholder={t.password}
            secureTextEntry
          />

          <Button
            title={
              busy
                ? t.wait
                : mode === 'login'
                ? t.signIn
                : t.create
            }
            onPress={submitAuth}
            disabled={busy}
          />

          <Button
            secondary
            title={
              mode === 'login'
                ? t.switchRegister
                : t.switchLogin
            }
            onPress={() =>
              setMode(mode === 'login' ? 'register' : 'login')
            }
          />

          {mode === 'login' && (
            <TouchableOpacity
              disabled={busy}
              onPress={resetPassword}
            >
              <Text style={s.link}>{t.forgot}</Text>
            </TouchableOpacity>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ======================================
  // MAIN APPLICATION
  // ======================================

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >

        {/* HEADER */}

        <View style={s.header}>
          <View>
            <Text style={s.logoText}>FINORA</Text>

            <Text style={s.muted}>
              {t.hello}, {user.displayName || user.email}
            </Text>
          </View>

          <TouchableOpacity onPress={() => signOut(auth)}>
            <Text style={s.link}>{t.logout}</Text>
          </TouchableOpacity>
        </View>

        {/* LANGUAGE */}

        <LanguagePicker
          lang={lang}
          onChange={changeLanguage}
          t={t}
        />

        {/* NAVIGATION */}

        <View style={s.tabs}>
          {[
            ['overview', t.overview],
            ['add', t.add],
            ['transactions', t.history],
            ['budget', t.budget],
            ['profile', t.profile],
          ].map(([id, label]) => (
            <TouchableOpacity
              key={id}
              onPress={() => setTab(id)}
              style={[
                s.tab,
                tab === id && s.tabActive,
              ]}
            >
              <Text
                style={[
                  s.tabText,
                  tab === id && { color: C.text },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* OVERVIEW */}

        {tab === 'overview' && (
          <>
            <View style={s.hero}>
              <Text style={s.muted}>{t.balance}</Text>

              <Text style={s.balance}>
                {money(totals.income - totals.expense, lang)}
              </Text>

              <Text style={s.muted}>
                {t.balanceDescription}
              </Text>
            </View>

            <View style={s.row}>
              <View style={s.stat}>
                <Text style={s.muted}>{t.incomeMonth}</Text>

                <Text
                  style={[
                    s.statValue,
                    { color: C.green },
                  ]}
                >
                  {money(monthTotals.income, lang)}
                </Text>
              </View>

              <View style={s.stat}>
                <Text style={s.muted}>{t.expenseMonth}</Text>

                <Text
                  style={[
                    s.statValue,
                    { color: C.red },
                  ]}
                >
                  {money(monthTotals.expense, lang)}
                </Text>
              </View>
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>
                {t.monthlyBudget}
              </Text>

              <Text style={s.balanceSmall}>
                {money(monthTotals.expense, lang)}
                {' / '}
                {money(budget, lang)}
              </Text>

              <View style={s.progress}>
                <View
                  style={[
                    s.progressFill,
                    {
                      width: `${
                        Math.min(
                          100,
                          (monthTotals.expense / budget) * 100
                        )
                      }%`,
                    },
                  ]}
                />
              </View>

              <Text style={s.muted}>
                {budget > monthTotals.expense
                  ? `${t.remaining}: ${money(
                      budget - monthTotals.expense,
                      lang
                    )}`
                  : t.limitReached}
              </Text>
            </View>

            <Text style={s.sectionTitle}>
              {t.recent}
            </Text>

            {transactions.slice(0, 5).map(transaction => (
              <TransactionRow
                key={transaction.id}
                item={transaction}
                onDelete={deleteTransaction}
                lang={lang}
                t={t}
              />
            ))}

            {transactions.length === 0 && (
              <Text style={s.muted}>
                {t.noTransactions}
              </Text>
            )}
          </>
        )}

        {/* ADD TRANSACTION */}

        {tab === 'add' && (
          <View style={s.card}>
            <Text style={s.sectionTitle}>
              {t.newTransaction}
            </Text>

            <Text style={s.muted}>
              {t.transactionType}
            </Text>

            <View style={s.row}>
              {[
                ['expense', t.expense],
                ['income', t.income],
              ].map(([id, label]) => (
                <TouchableOpacity
                  key={id}
                  onPress={() => setKind(id)}
                  style={[
                    s.choice,
                    kind === id && s.choiceActive,
                  ]}
                >
                  <Text
                    style={{
                      color: kind === id ? C.text : C.muted,
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Field
              value={title}
              onChangeText={setTitle}
              placeholder={t.description}
            />

            <Field
              value={amount}
              onChangeText={setAmount}
              placeholder={t.amount}
              keyboardType="decimal-pad"
            />

            <Field
              value={category}
              onChangeText={setCategory}
              placeholder={t.category}
            />

            <Button
              title={busy ? t.wait : t.saveTransaction}
              onPress={addTransaction}
              disabled={busy}
            />
          </View>
        )}

        {/* TRANSACTIONS */}

        {tab === 'transactions' && (
          <>
            <Text style={s.sectionTitle}>
              {t.allTransactions}
            </Text>

            {transactions.map(transaction => (
              <TransactionRow
                key={transaction.id}
                item={transaction}
                onDelete={deleteTransaction}
                lang={lang}
                t={t}
              />
            ))}

            {transactions.length === 0 && (
              <Text style={s.muted}>
                {t.noHistory}
              </Text>
            )}
          </>
        )}

        {/* BUDGET */}

        {tab === 'budget' && (
          <View style={s.card}>
            <Text style={s.sectionTitle}>
              {t.monthlyBudget}
            </Text>

            <Text style={s.muted}>
              {t.budgetDescription}
            </Text>

            <Field
              value={budgetInput}
              onChangeText={setBudgetInput}
              placeholder={t.amount}
              keyboardType="decimal-pad"
            />

            <Button
              title={busy ? t.wait : t.saveBudget}
              onPress={saveBudget}
              disabled={busy}
            />

            <Text style={s.muted}>
              {t.currentSpending}: {money(monthTotals.expense, lang)}
            </Text>
          </View>
        )}

        {/* PROFILE */}

        {tab === 'profile' && (
          <View style={s.card}>
            <View style={s.profileAvatar}>
              <Text style={s.avatarLetter}>
                {(profileName || user.email || 'F')
                  .charAt(0)
                  .toUpperCase()}
              </Text>
            </View>

            <Text style={s.profileName}>
              {profileName || user.displayName || 'FINORA'}
            </Text>

            <Text style={s.muted}>
              {t.profileDescription}
            </Text>

            <Text style={s.fieldLabel}>
              {t.editName}
            </Text>

            <Field
              value={profileName}
              onChangeText={setProfileName}
              placeholder={t.name}
            />

            <Text style={s.fieldLabel}>
              {t.emailReadonly}
            </Text>

            <Field
              value={user.email || ''}
              editable={false}
              placeholder={t.email}
            />

            <Button
              title={busy ? t.wait : t.saveProfile}
              onPress={saveProfile}
              disabled={busy}
            />

            <View style={s.profileDivider} />

            <Text style={s.cardTitle}>
              {t.settings}
            </Text>

            <Text style={s.muted}>
              {t.resetDescription}
            </Text>

            <Button
              secondary
              title={t.resetPassword}
              onPress={() => {
                if (user.email) {
                  setEmail(user.email);
                  sendPasswordResetEmail(auth, user.email)
                    .then(() =>
                      Alert.alert(
                        t.passwordResetTitle,
                        t.passwordSent + ' ' + t.passwordEmail
                      )
                    )
                    .catch(error =>
                      Alert.alert(t.error, error.message)
                    );
                }
              }}
            />

            <Button
              secondary
              title={t.logout}
              onPress={() => signOut(auth)}
            />
          </View>
        )}

        {/* FOOTER */}

        <Text style={s.footer}>
          {t.footer}
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

// ========================================
// STYLES
// ========================================

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
  },

  content: {
    padding: 20,
    paddingBottom: 45,
  },

  authWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 26,
  },

  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 25,
  },

  logoMark: {
    backgroundColor: C.purple,
    color: C.bg,
    fontSize: 23,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },

  logoText: {
    color: C.text,
    fontWeight: '900',
    letterSpacing: 3,
    fontSize: 20,
  },

  h1: {
    fontSize: 28,
    color: C.text,
    fontWeight: '800',
    marginBottom: 8,
    marginTop: 15,
  },

  muted: {
    color: C.muted,
    fontSize: 12,
    marginBottom: 10,
  },

  input: {
    backgroundColor: C.panel,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    color: C.text,
    marginTop: 12,
    fontSize: 15,
  },

  button: {
    backgroundColor: C.purple,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
  },

  secondary: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
  },

  buttonText: {
    color: C.bg,
    fontWeight: '800',
  },

  link: {
    color: C.purple,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 15,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },

  languageBox: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    padding: 12,
    borderRadius: 13,
    marginBottom: 16,
  },

  languageTitle: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 9,
  },

  languageButtons: {
    flexDirection: 'row',
    gap: 8,
  },

  languageButton: {
    flex: 1,
    padding: 10,
    borderRadius: 9,
    backgroundColor: C.panel2,
    alignItems: 'center',
  },

  languageActive: {
    backgroundColor: C.purple,
  },

  languageText: {
    color: C.muted,
    fontWeight: '900',
  },

  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: C.panel,
    padding: 5,
    borderRadius: 13,
    marginBottom: 18,
    gap: 4,
  },

  tab: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 9,
  },

  tabActive: {
    backgroundColor: C.panel2,
  },

  tabText: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '700',
  },

  hero: {
    backgroundColor: C.panel,
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 12,
  },

  balance: {
    fontSize: 32,
    color: C.text,
    fontWeight: '900',
    marginVertical: 8,
  },

  balanceSmall: {
    fontSize: 20,
    color: C.text,
    fontWeight: '800',
    marginVertical: 12,
  },

  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  stat: {
    flex: 1,
    backgroundColor: C.panel,
    padding: 16,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: C.line,
  },

  statValue: {
    fontSize: 16,
    fontWeight: '800',
  },

  card: {
    backgroundColor: C.panel,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 15,
  },

  cardTitle: {
    color: C.text,
    fontWeight: '800',
    fontSize: 15,
  },

  progress: {
    height: 8,
    backgroundColor: C.line,
    borderRadius: 10,
    overflow: 'hidden',
    marginVertical: 12,
  },

  progressFill: {
    height: 8,
    backgroundColor: C.green,
  },

  sectionTitle: {
    color: C.text,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 12,
  },

  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.panel,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },

  txTitle: {
    color: C.text,
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 4,
  },

  txAmount: {
    fontWeight: '800',
    fontSize: 13,
  },

  delete: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  choice: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: C.panel2,
    alignItems: 'center',
  },

  choiceActive: {
    borderWidth: 1,
    borderColor: C.purple,
  },

  profileAvatar: {
    width: 85,
    height: 85,
    borderRadius: 50,
    backgroundColor: C.purple,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 15,
  },

  avatarLetter: {
    color: C.bg,
    fontSize: 36,
    fontWeight: '900',
  },

  profileName: {
    color: C.text,
    fontSize: 23,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },

  fieldLabel: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 15,
  },

  profileDivider: {
    height: 1,
    backgroundColor: C.line,
    marginVertical: 22,
  },

  footer: {
    color: C.muted,
    textAlign: 'center',
    fontSize: 10,
    marginTop: 24,
  },
});
