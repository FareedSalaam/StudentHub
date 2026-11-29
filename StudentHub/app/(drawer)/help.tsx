import React from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';

const sections = [
  {
    icon: '🎓',
    title: '1. Understand College Applications',
    subtitle: 'Know your options before senior year.',
    tips: [
      'Early Action (EA): Apply early and usually receive an earlier decision. It is generally non-binding.',
      'Early Decision (ED): A binding application plan. If accepted, you generally commit to attending, subject to the plan’s terms.',
      'Regular Decision (RD): Apply by the regular deadline and compare your options later.',
      'Rolling Admission: Colleges review applications as they arrive, so applying earlier can be beneficial.',
      'UC and CSU applications: California public universities use their own application systems and deadlines.',
      'Community college transfer: You can start at a community college and transfer to a four-year university. Research transfer requirements early.',
    ],
  },
  {
    icon: '📊',
    title: '2. GPA and Academic Performance',
    subtitle: 'Your grades matter, but context matters too.',
    tips: [
      'Your GPA is an important part of your application, especially your grades in college-preparatory courses.',
      'Highly selective colleges often consider grades, course rigor, activities, essays, and other factors.',
      'UC and CSU campuses calculate GPAs using their own rules. Your high school GPA may not be the GPA used for admission.',
      'Different campuses and majors can have very different admission expectations.',
      'Check each college’s official admissions page for its GPA ranges and requirements. Published ranges are not guarantees.',
      'Prioritize consistent grades. Taking more AP classes is not automatically better if it seriously hurts your performance.',
    ],
  },
  {
    icon: '📚',
    title: '3. Plan Your Classes and APs',
    subtitle: 'Build a schedule that challenges you without overwhelming you.',
    tips: [
      'Meet with your counselor before changing your course schedule.',
      'Ask whether your school offers approved ways to meet graduation requirements efficiently, such as summer courses or dual enrollment.',
      'Only consider skipping or accelerating a class if your school permits it and you understand the consequences.',
      'Check prerequisites, graduation requirements, and A-G requirements if you plan to apply to California public universities.',
      'Choose AP courses based on your interests, intended major, strengths, and available workload.',
      'A balanced schedule with strong grades, activities, and enough sleep is often more sustainable than taking every available AP.',
    ],
  },
  {
    icon: '📝',
    title: '4. SAT, ACT, and PSAT',
    subtitle: 'Start preparing early enough to leave room for a retake.',
    tips: [
      'Take the PSAT/NMSQT seriously in the fall of junior year if you want to be considered for National Merit recognition.',
      'Ask your school about the PSAT 10 and other practice opportunities.',
      'Begin SAT or ACT preparation early. If you are ready, consider a first official test in spring of junior year.',
      'Leave time for a possible retake before college deadlines.',
      'Check each college’s current testing policy. Some schools require scores, some are test-optional, and policies can change.',
      'Use official practice materials and register through the official testing organizations.',
    ],
  },
  {
    icon: '💰',
    title: '5. Scholarships and Financial Aid',
    subtitle: 'You do not have to wait until senior year.',
    tips: [
      'Start researching scholarships during junior year or earlier. Some programs have age, grade-level, or eligibility requirements.',
      'Keep a document of deadlines, eligibility rules, required essays, and recommendation letters.',
      'Build a resume of activities, leadership, volunteering, projects, awards, and work experience.',
      'Ask your counselor about local scholarships, school foundations, and community organizations.',
      'During senior year, complete the FAFSA or California Dream Act Application if eligible, along with any required financial-aid forms.',
      'Never pay someone just to access a scholarship, and be cautious of guaranteed-award claims or requests for sensitive information.',
    ],
  },
  {
    icon: '📅',
    title: '6. A Simple College Timeline',
    subtitle: 'Small steps now can prevent last-minute stress.',
    tips: [
      'Freshman year: Explore interests, establish study habits, and learn graduation requirements.',
      'Sophomore year: Review your grades, explore careers, and learn about the PSAT and available advanced classes.',
      'Junior year: Research colleges, take the PSAT/NMSQT, plan SAT/ACT testing if needed, and start scholarship research.',
      'Summer before senior year: Draft application essays, build your college list, and request recommendations early when appropriate.',
      'Senior year: Submit applications and financial-aid forms by each official deadline.',
      'Every year: Keep track of grades, activities, important dates, and questions for your counselor.',
    ],
  },
];

export default function HelpScreen() {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹  Back</Text>
      </Pressable>

      <Text style={styles.eyebrow}>STUDENTHUB RESOURCE CENTER</Text>
      <Text style={styles.heading}>Help & College Planning</Text>
      <Text style={styles.intro}>
        College can feel complicated. Use this guide to plan your classes,
        understand applications, prepare for tests, and find scholarship
        opportunities without leaving everything until senior year.
      </Text>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>💡 Remember</Text>
        <Text style={styles.noticeText}>
          There is no single path to college. Check official requirements
          and deadlines, and talk with your school counselor before making
          major decisions about your courses or applications.
        </Text>
      </View>

      {sections.map((section) => (
        <View key={section.title} style={styles.card}>
          <Text style={styles.icon}>{section.icon}</Text>
          <Text style={styles.cardTitle}>{section.title}</Text>
          <Text style={styles.subtitle}>{section.subtitle}</Text>

          {section.tips.map((tip, index) => (
            <View key={index} style={styles.tipRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.tip}>{tip}</Text>
            </View>
          ))}
        </View>
      ))}

      <View style={styles.footer}>
        <Text style={styles.footerTitle}>Take the next step</Text>
        <Text style={styles.footerText}>
          Choose one task to complete this week: check a college's
          requirements, ask your counselor a question, make a testing plan,
          or research one scholarship.
        </Text>
        <Text style={styles.disclaimer}>
          This guide is for general educational purposes. Requirements,
          testing policies, financial-aid rules, and deadlines vary by
          institution and may change.
        </Text>
        <Text style={styles.brand}>StudentHub • Your future, organized.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingRight: 16,
    marginBottom: 16,
  },
  backText: {
    color: '#3156A3',
    fontSize: 16,
    fontWeight: '600',
  },
  eyebrow: {
    color: '#5270AC',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  heading: {
    color: '#17243B',
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
    marginBottom: 12,
  },
  intro: {
    color: '#586579',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 20,
  },
  notice: {
    backgroundColor: '#E8EEFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 18,
  },
  noticeTitle: {
    color: '#263F79',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 7,
  },
  noticeText: {
    color: '#344A75',
    fontSize: 14,
    lineHeight: 21,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 19,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E7ECF3',
  },
  icon: {
    fontSize: 27,
    marginBottom: 10,
  },
  cardTitle: {
    color: '#17243B',
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 26,
  },
  subtitle: {
    color: '#738096',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 15,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bullet: {
    color: '#5270AC',
    fontSize: 19,
    lineHeight: 23,
    marginRight: 9,
  },
  tip: {
    flex: 1,
    color: '#465368',
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    backgroundColor: '#17243B',
    borderRadius: 18,
    padding: 20,
    marginTop: 2,
  },
  footerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 9,
  },
  footerText: {
    color: '#E0E7F3',
    fontSize: 14,
    lineHeight: 22,
  },
  disclaimer: {
    color: '#B9C6D9',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 16,
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 17,
  },
});