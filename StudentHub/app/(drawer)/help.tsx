
import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Grade = 9 | 10 | 11 | 12;

type Resource = {
  title: string;
  url: string;
};

type Section = {
  icon: string;
  title: string;
  description: string;
  tips: string[];
  links?: Resource[];
};

const grades: Grade[] = [9, 10, 11, 12];

const gradeNames = {
  9: 'Freshman',
  10: 'Sophomore',
  11: 'Junior',
  12: 'Senior',
};

const gradeDescriptions = {
  9: 'Build strong foundations and explore your interests.',
  10: 'Challenge yourself and discover new opportunities.',
  11: 'Prepare for college, careers, and applications.',
  12: 'Complete your applications and plan your next steps.',
};

const resources: Record<Grade, Section[]> = {
  9: [
    {
      icon: '📚',
      title: 'Academic Foundations',
      description: 'Start high school with strong habits.',
      tips: [
        'Understand your school’s graduation requirements.',
        'Learn how weighted and unweighted GPA work.',
        'Create a consistent homework and study routine.',
        'Ask teachers for help before falling behind.',
        'Review California A-G requirements with your counselor.',
      ],
      links: [
        {
          title: 'UC A-G Requirements',
          url: 'https://admission.universityofcalifornia.edu/admission-requirements/',
        },
        {
          title: 'Khan Academy',
          url: 'https://www.khanacademy.org/',
        },
      ],
    },
    {
      icon: '🤝',
      title: 'Explore Your Interests',
      description: 'Discover activities you genuinely enjoy.',
      tips: [
        'Explore school clubs, sports, music, and volunteering.',
        'Try activities outside your usual interests.',
        'Keep a record of projects and accomplishments.',
        'Focus on meaningful participation rather than collecting activities.',
      ],
    },
    {
      icon: '🗓️',
      title: 'Four-Year Planning',
      description: 'Make informed decisions about future classes.',
      tips: [
        'Meet with your counselor to create a four-year plan.',
        'Understand prerequisites for advanced courses.',
        'Explore honors, AP, and dual enrollment opportunities.',
        'Maintain a manageable workload and get enough sleep.',
      ],
    },
  ],

  10: [
    {
      icon: '📊',
      title: 'GPA and Course Planning',
      description: 'Develop a challenging but balanced schedule.',
      tips: [
        'Review your transcript and graduation progress.',
        'Choose advanced classes based on your strengths and interests.',
        'Ask your counselor about dual enrollment.',
        'Remember that UC and CSU calculate admission GPAs using their own rules.',
        'Check course prerequisites before changing your schedule.',
      ],
      links: [
        {
          title: 'AP Students',
          url: 'https://apstudents.collegeboard.org/',
        },
        {
          title: 'California Community Colleges',
          url: 'https://www.cccco.edu/',
        },
      ],
    },
    {
      icon: '📝',
      title: 'Testing Preparation',
      description: 'Become familiar with standardized tests.',
      tips: [
        'Ask your school about PSAT 10 opportunities.',
        'Explore the differences between the SAT and ACT.',
        'Use official practice materials.',
        'Identify academic areas where you need additional support.',
      ],
      links: [
        {
          title: 'College Board',
          url: 'https://www.collegeboard.org/',
        },
        {
          title: 'Official SAT Practice',
          url: 'https://www.khanacademy.org/digital-sat',
        },
      ],
    },
    {
      icon: '💼',
      title: 'Career Exploration',
      description: 'Connect your interests to possible careers.',
      tips: [
        'Explore careers related to your favorite subjects.',
        'Look for age-appropriate summer programs.',
        'Build personal projects and volunteer experience.',
        'Take on meaningful responsibilities in your activities.',
        'Start developing a resume.',
      ],
      links: [
        {
          title: 'Occupational Outlook Handbook',
          url: 'https://www.bls.gov/ooh/',
        },
        {
          title: 'CareerOneStop',
          url: 'https://www.careeronestop.org/',
        },
      ],
    },
  ],

  11: [
    {
      icon: '🎓',
      title: 'College Research',
      description: 'Start building a balanced college list.',
      tips: [
        'Research colleges based on majors, cost, location, and campus environment.',
        'Build a list containing reach, target, and likely-admission schools.',
        'Research community college transfer pathways.',
        'Review official admission requirements for each institution.',
        'Use net price calculators to estimate college costs.',
      ],
      links: [
        {
          title: 'College Scorecard',
          url: 'https://collegescorecard.ed.gov/',
        },
        {
          title: 'UC Admissions',
          url: 'https://admission.universityofcalifornia.edu/',
        },
        {
          title: 'Cal State Apply',
          url: 'https://www.calstate.edu/apply',
        },
        {
          title: 'ASSIST Transfer Planning',
          url: 'https://assist.org/',
        },
      ],
    },
    {
      icon: '📝',
      title: 'SAT, ACT, and PSAT',
      description: 'Plan testing around your college goals.',
      tips: [
        'Ask about the fall PSAT/NMSQT and National Merit eligibility.',
        'Check the testing policy of each college.',
        'Prepare for the SAT or ACT if relevant to your applications.',
        'Consider testing in spring to leave time for a retake.',
        'Use official preparation materials.',
      ],
      links: [
        {
          title: 'SAT Registration',
          url: 'https://satsuite.collegeboard.org/sat',
        },
        {
          title: 'ACT',
          url: 'https://www.act.org/',
        },
        {
          title: 'National Merit Scholarship',
          url: 'https://www.nationalmerit.org/',
        },
      ],
    },
    {
      icon: '💼',
      title: 'Experience and Opportunities',
      description: 'Develop skills outside the classroom.',
      tips: [
        'Research internships and summer enrichment programs.',
        'Build projects related to your interests.',
        'Document leadership, volunteering, and work experience.',
        'Ask teachers and counselors about local opportunities.',
        'Update your resume regularly.',
      ],
    },
    {
      icon: '✍️',
      title: 'Application Preparation',
      description: 'Reduce stress before senior year.',
      tips: [
        'Research application platforms and essay requirements.',
        'Identify teachers who could write recommendations.',
        'Start brainstorming personal experiences for essays.',
        'Research scholarships and financial aid.',
        'Create a calendar of important deadlines.',
      ],
      links: [
        {
          title: 'Common App',
          url: 'https://www.commonapp.org/',
        },
        {
          title: 'UC Personal Insight Questions',
          url: 'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-freshman/personal-insight-questions.html',
        },
      ],
    },
  ],

  12: [
    {
      icon: '🎓',
      title: 'College Applications',
      description: 'Understand application systems and deadlines.',
      tips: [
        'Early Action: Generally non-binding early applications.',
        'Early Decision: Generally binding, subject to the agreement’s terms.',
        'Regular Decision: Apply by the regular deadline.',
        'Rolling Admission: Applications are reviewed as they arrive.',
        'UC and CSU use separate application systems.',
        'Verify all deadlines through official college websites.',
        'Consider community college and transfer pathways.',
      ],
      links: [
        {
          title: 'UC Application',
          url: 'https://apply.universityofcalifornia.edu/',
        },
        {
          title: 'Cal State Apply',
          url: 'https://www.calstate.edu/apply',
        },
        {
          title: 'Common App',
          url: 'https://www.commonapp.org/',
        },
        {
          title: 'California Community Colleges',
          url: 'https://www.cccapply.org/',
        },
      ],
    },
    {
      icon: '💰',
      title: 'Financial Aid and Scholarships',
      description: 'Understand how to pay for college.',
      tips: [
        'Complete the FAFSA or California Dream Act Application if eligible.',
        'Check whether your colleges require additional financial aid forms.',
        'Research local and national scholarships.',
        'Track scholarship essays and deadlines.',
        'Compare financial aid offers before committing.',
        'Be cautious of scholarship scams and guaranteed-award claims.',
      ],
      links: [
        {
          title: 'Federal Student Aid',
          url: 'https://studentaid.gov/',
        },
        {
          title: 'California Dream Act',
          url: 'https://dream.csac.ca.gov/',
        },
        {
          title: 'California Student Aid Commission',
          url: 'https://www.csac.ca.gov/',
        },
        {
          title: 'CSS Profile',
          url: 'https://cssprofile.collegeboard.org/',
        },
      ],
    },
    {
      icon: '📊',
      title: 'Senior Year Academics',
      description: 'Finish high school successfully.',
      tips: [
        'Maintain your academic performance after submitting applications.',
        'Complete graduation and admission requirements.',
        'Report schedule changes when colleges require them.',
        'Request official transcripts when necessary.',
        'Check your college application portals regularly.',
      ],
    },
    {
      icon: '🚀',
      title: 'Life After Graduation',
      description: 'Prepare for your next chapter.',
      tips: [
        'Compare admission offers and actual attendance costs.',
        'Complete enrollment requirements by their deadlines.',
        'Research housing, transportation, and orientation.',
        'Explore career training and apprenticeship alternatives.',
        'Learn about academic advising and campus support services.',
      ],
      links: [
        {
          title: 'Apprenticeship Opportunities',
          url: 'https://www.apprenticeship.gov/',
        },
        {
          title: 'California Transfer Resources',
          url: 'https://assist.org/',
        },
      ],
    },
  ],
};

const checklists: Record<Grade, string[]> = {
  9: [
    'Meet with my school counselor',
    'Review graduation requirements',
    'Explore a school activity',
    'Create a study routine',
    'Develop a four-year course plan',
  ],
  10: [
    'Review my transcript',
    'Explore advanced courses',
    'Research potential careers',
    'Start a resume',
    'Explore summer opportunities',
  ],
  11: [
    'Build a preliminary college list',
    'Review college testing policies',
    'Research financial aid',
    'Update my activities and resume',
    'Brainstorm application essays',
    'Plan senior year courses',
  ],
  12: [
    'Finalize my college list',
    'Track application deadlines',
    'Complete application essays',
    'Submit college applications',
    'Complete eligible financial aid forms',
    'Compare admission and financial aid offers',
    'Complete enrollment requirements',
  ],
};

export default function HelpScreen() {
  const [grade, setGrade] = useState<Grade | null>(null);

  const [expanded, setExpanded] = useState<string[]>([]);

  const [completed, setCompleted] = useState<string[]>([]);

  const [linkError, setLinkError] = useState('');

  function selectGrade(value: Grade) {
    setGrade(value);
    setExpanded([]);
    setLinkError('');
  }

  function toggleSection(title: string) {
    setExpanded((previous) =>
      previous.includes(title)
        ? previous.filter((item) => item !== title)
        : [...previous, title]
    );
  }

  function toggleTask(task: string) {
    setCompleted((previous) =>
      previous.includes(task)
        ? previous.filter((item) => item !== task)
        : [...previous, task]
    );
  }

  async function openResource(url: string) {
    setLinkError('');

    try {
      await Linking.openURL(url);
    } catch {
      setLinkError('Unable to open this resource.');
    }
  }

  const tasks = grade ? checklists[grade] : [];

  const completedCount = tasks.filter(
    (task) => completed.includes(`${grade}-${task}`)
  ).length;

  const progress = tasks.length
    ? (completedCount / tasks.length) * 100
    : 0;

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>
          STUDENTHUB RESOURCE CENTER
        </Text>

        <Text style={styles.heading}>
          Plan your future.
        </Text>

        <Text style={styles.intro}>
          Explore academic guidance, college preparation,
          career opportunities, and financial aid based on
          your grade level.
        </Text>

        <Text style={styles.sectionTitle}>
          Select your grade
        </Text>

        <View style={styles.gradeRow}>
          {grades.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{
                selected: grade === item,
              }}
              onPress={() => selectGrade(item)}
              style={[
                styles.gradeButton,
                grade === item && styles.gradeActive,
              ]}
            >
              <Text
                style={[
                  styles.gradeNumber,
                  grade === item && styles.activeText,
                ]}
              >
                {item}th
              </Text>

              <Text
                style={[
                  styles.gradeName,
                  grade === item && styles.activeText,
                ]}
              >
                {gradeNames[item]}
              </Text>
            </Pressable>
          ))}
        </View>

        {grade === null ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🎓</Text>

            <Text style={styles.emptyTitle}>
              Find your next step
            </Text>

            <Text style={styles.emptyText}>
              Choose your grade above to see resources
              and a personalized planning checklist.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={styles.heroLabel}>
                GRADE {grade} RESOURCE GUIDE
              </Text>

              <Text style={styles.heroTitle}>
                {gradeNames[grade]} year
              </Text>

              <Text style={styles.heroDescription}>
                {gradeDescriptions[grade]}
              </Text>
            </View>

            <View style={styles.checklistCard}>
              <View style={styles.checklistHeader}>
                <Text style={styles.sectionTitle}>
                  Your checklist
                </Text>

                <Text style={styles.progressLabel}>
                  {completedCount}/{tasks.length}
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]}
                />
              </View>

              {tasks.map((task) => {
                const key = `${grade}-${task}`;
                const checked = completed.includes(key);

                return (
                  <Pressable
                    key={key}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    onPress={() => toggleTask(key)}
                    style={styles.taskRow}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        checked && styles.checked,
                      ]}
                    >
                      {checked && (
                        <Text style={styles.checkmark}>
                          ✓
                        </Text>
                      )}
                    </View>

                    <Text
                      style={[
                        styles.taskText,
                        checked && styles.completedText,
                      ]}
                    >
                      {task}
                    </Text>
                  </Pressable>
                );
              })}

              <Text style={styles.smallText}>
                Checklist progress is temporary and resets
                when this screen is remounted.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              Explore resources
            </Text>

            {resources[grade].map((section) => {
              const isExpanded = expanded.includes(
                section.title
              );

              return (
                <View
                  key={section.title}
                  style={styles.card}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      expanded: isExpanded,
                    }}
                    onPress={() =>
                      toggleSection(section.title)
                    }
                    style={styles.cardHeader}
                  >
                    <View style={styles.iconBox}>
                      <Text style={styles.icon}>
                        {section.icon}
                      </Text>
                    </View>

                    <View style={styles.cardHeaderText}>
                      <Text style={styles.cardTitle}>
                        {section.title}
                      </Text>

                      <Text style={styles.description}>
                        {section.description}
                      </Text>
                    </View>

                    <Text style={styles.chevron}>
                      {isExpanded ? '−' : '+'}
                    </Text>
                  </Pressable>

                  {isExpanded && (
                    <View style={styles.cardBody}>
                      {section.tips.map((tip, index) => (
                        <View
                          key={index}
                          style={styles.tipRow}
                        >
                          <Text style={styles.bullet}>
                            •
                          </Text>

                          <Text style={styles.tip}>
                            {tip}
                          </Text>
                        </View>
                      ))}

                      {section.links &&
                        section.links.length > 0 && (
                          <View style={styles.links}>
                            <Text style={styles.linkHeading}>
                              Official resources
                            </Text>

                            {section.links.map((link) => (
                              <Pressable
                                key={link.url}
                                accessibilityRole="link"
                                onPress={() =>
                                  openResource(link.url)
                                }
                                style={styles.linkButton}
                              >
                                <Text style={styles.linkText}>
                                  {link.title}
                                </Text>

                                <Text style={styles.linkText}>
                                  ↗
                                </Text>
                              </Pressable>
                            ))}
                          </View>
                        )}
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}

        {linkError ? (
          <Text style={styles.error}>{linkError}</Text>
        ) : null}

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>
            💡 Remember
          </Text>

          <Text style={styles.noticeText}>
            There is no single path to success. Requirements,
            deadlines, and financial aid eligibility can change.
            Verify information through official sources and
            speak with your school counselor.
          </Text>
        </View>

        <Text style={styles.footer}>
          StudentHub · Your future, organized.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },

  content: {
    padding: 20,
    paddingBottom: 36,
    maxWidth: 850,
    width: '100%',
    alignSelf: 'center',
  },

  eyebrow: {
    fontSize: 10,
    color: '#3157D5',
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 8,
  },

  heading: {
    fontSize: 30,
    fontWeight: '800',
    color: '#172033',
    letterSpacing: -0.7,
    marginBottom: 10,
  },

  intro: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 22,
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172033',
    marginBottom: 12,
  },

  gradeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 22,
  },

  gradeButton: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 14,
    paddingHorizontal: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },

  gradeActive: {
    backgroundColor: '#3157D5',
    borderColor: '#3157D5',
  },

  gradeNumber: {
    fontSize: 19,
    fontWeight: '800',
    color: '#172033',
    marginBottom: 5,
  },

  gradeName: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },

  activeText: {
    color: '#FFFFFF',
  },

  hero: {
    backgroundColor: '#3157D5',
    padding: 22,
    borderRadius: 20,
    marginBottom: 20,
  },

  heroLabel: {
    fontSize: 10,
    color: '#DCE5FF',
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
  },

  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },

  heroDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: '#EDF1FF',
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 28,
    alignItems: 'center',
    marginBottom: 22,
  },

  emptyIcon: {
    fontSize: 36,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#172033',
    marginBottom: 8,
  },

  emptyText: {
    fontSize: 13,
    lineHeight: 21,
    color: '#64748B',
    textAlign: 'center',
  },

  checklistCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    marginBottom: 24,
  },

  checklistHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  progressLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3157D5',
  },

  progressTrack: {
    height: 7,
    backgroundColor: '#E9EEFF',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 15,
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#3157D5',
    borderRadius: 10,
  },

  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 10,
  },

  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checked: {
    backgroundColor: '#3157D5',
    borderColor: '#3157D5',
  },

  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  taskText: {
    flex: 1,
    color: '#475569',
    fontSize: 13,
    lineHeight: 19,
  },

  completedText: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },

  smallText: {
    fontSize: 10,
    color: '#64748B',
    lineHeight: 15,
    marginTop: 12,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    overflow: 'hidden',
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    gap: 12,
  },

  iconBox: {
    width: 44,
    height: 44,
    backgroundColor: '#E9EEFF',
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  icon: {
    fontSize: 22,
  },

  cardHeaderText: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 15,
    color: '#172033',
    fontWeight: '700',
    marginBottom: 4,
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
    color: '#64748B',
  },

  chevron: {
    fontSize: 24,
    color: '#3157D5',
  },

  cardBody: {
    padding: 17,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },

  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginBottom: 12,
  },

  bullet: {
    fontSize: 17,
    color: '#3157D5',
    lineHeight: 21,
  },

  tip: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    color: '#475569',
  },

  links: {
    marginTop: 8,
    gap: 8,
  },

  linkHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#172033',
    marginBottom: 4,
  },

  linkButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },

  linkText: {
    fontSize: 12,
    color: '#3157D5',
    fontWeight: '700',
  },

  notice: {
    backgroundColor: '#E8F7EE',
    padding: 18,
    borderRadius: 16,
    marginTop: 12,
  },

  noticeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#226B4A',
    marginBottom: 8,
  },

  noticeText: {
    fontSize: 13,
    lineHeight: 21,
    color: '#386C54',
  },

  error: {
    fontSize: 12,
    color: '#DC2626',
    marginVertical: 10,
  },

  footer: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 26,
  },
});
