# AI Storytelling System 

I built an intelligent two-agent system that creates bedtime stories for kids (Ages 5-10) through a process of iterative refinement as well as quality assessment. 

## 📚 Table of Contents
- [System Architecture](#system-architecture)
- [Installation](#installation)
- [How to Use](#how-to-use)
- [Design Decisions](#design-decisions)
- [Example Output](#example-output)


## System Architecture

```
╔══════════════════════════════════════════════════════════════════╗
║                    STORYTELLING SYSTEM ARCHITECTURE              ║
╚══════════════════════════════════════════════════════════════════╝

┌─────────┐
│  USER   │ ──────► Story Request
└─────────┘             │
                        │
                        ▼
             ┌──────────────────┐
             │  CATEGORIZER     │ ──► (Adventure/Fairy Tale/etc.)
             └──────────────────┘             │
                                              │
                        ┌─────────────────────┘
                        ▼
┌─────────────────────────────────────────────┐
│            STORYTELLER AGENT                │
│  • Receives categorized request             │
│  • Uses category-specific prompts           │
│  • Generates age-appropriate story          │
│  • Incorporates feedback in revisions       │
└─────────────────────────────────────────────┘
                        │
                        │ Story
                        ▼
┌─────────────────────────────────────────────┐
│              JUDGE AGENT                    │
│  • Evaluates against rubric                 │
│  • Checks age-appropriateness               │
│  • Verifies story structure                 │
│  • Provides specific feedback               │
└─────────────────────────────────────────────┘
                        │
                        │ Approved?
                        ▼
                ┌───────────────┐
                │      NO       │──────► Feedback Loop
                └───────────────┘         (Max 3 iterations)
                        │
                        │ YES
                        ▼
┌─────────────────────────────────────────────┐
│         USER FEEDBACK (Optional)            │
│  • User can request changes                 │
│  • Final revision if needed                 │
└─────────────────────────────────────────────┘
                        │
                        ▼
                ┌───────────────┐
                │  FINAL STORY  │
                └───────────────┘
```

## How to Use

### Basic Usage

1. **Run the script**:
   - Use 'python main.py' and an openai API key

2. **Choose input method**:
   - You can either select from the 5 examples (enter 1-5) OR type your own custom story request AND you have the option to refine the story later

3. **Save the story**:
   - Option to save the final story to a text file

### Example Story Requests

- "A story about a girl named Nandini and her best friend Sahithi, who happens to be a cat"
- "A boy who recieves a letter to go to a school where they teach about magic"
- "A dragon who wants to be a chef instead of breathing fire"
- "Two kids who discover a magical door in their backyard"
- "A shy elephant who wants to join the circus"

## 🎨 Design Decisions

### Core Architecture Choices

1. **Category-Specific Prompting**: I chose to have 7 categories as it seemed to be a sweet spot for kids stories, and different story types require different narrative approaches so categorization enables optimized generation strategies.
- 🗡️ **Adventure** - Quests, heroes, and journeys
- 👑 **Fairy Tales** - Magic, princesses, and classic tales
- 🤝 **Friendship** - Relationships and teamwork
- 🔍 **Mystery** - Puzzles and gentle secrets to solve
- 🐾 **Animal** - Talking animals and pet adventures
- 🐉 **Fantasy** - Dragons, wizards, and magical worlds
- 🏠 **Everyday Life** - School, family, and daily activities

2. **Iterative Refinement**: With a maximum of 3 iterations, the feedback loop engages optimal quality vs. efficiency and makes use of important design patterns: Specific, actionable feedback from Judge agent, an in-depth evaluation rubric (See #5), and automatic approval when quality standards are met

3. **Rubric-Based Evaluation**: Stories are evaluated on **Age Appropriateness** through the vocabulary and theme suitability, **Story Structure** with a clear beginning, middle, and end, as well as **Engagement** through character interest and plot excitement. Two other critical categories of this rubric are **Positive Values** to help build constructive themes and lessons as well as **Clarity** to encompass logical flow and comprehension.

4. **User Agency**: I wanted to make sure that the user felt like they had more control and clarity during the process so I added these features:
- 5 pre-loaded example story prompts for quick testing
- Optional user feedback phase after automated approval
- Story saving functionality for preservation
- Clear progress indicators throughout the process

5. **Temperature Manipulation**: Right off the bat, I knew that I needed to create a system that strategically adjusts temperature based on the generation context. I decided to build a system where the temperature gradually decreases through iterations, reflecting the transition from creative exploration to refined polish. This ensures a story can start with "imaginative" elements but later converge toward a well-structured narrative. This method takes advantage of the Transformer architecture in the best way possible.

#### Temperature Philosophy

- **High Temperature (0.7-1.0)**: creative, surprising elements
- **Medium Temperature (0.4-0.6)**: controlled creativity with consistency
- **Low Temperature (0.1-0.3)**: reliable, predictable outputs

### Story Parameters

- **Length**: 200-400 words optimal for bedtime reading (5-10 minute read time)
- **Vocabulary**: Deliberately simple, focusing on common words for the age group
- **Structure**: Classic story arc enforced (setup → conflict → resolution)
- **Themes**: Positive values mandatory (kindness, courage, friendship, curiosity)

## 📖 Example Output

### Input
"A brave knight who is afraid of the dark"

### Process
1. **Categorization**: Adventure
2. **Iteration 1**: Story generated with brave knight character
3. **Judge Feedback**: "Vocabulary too complex, needs clearer resolution"
4. **Iteration 2**: Simplified language, added satisfying ending
5. **Judge Approval**: ✅ Story meets all criteria

### Final Story (Sample)
> Once upon a time, there was a brave knight named Sir Leo. He could fight dragons and save villages, but he had one secret - he was afraid of the dark! One night, the kingdom needed him to rescue a lost puppy from a dark cave. Sir Leo was scared, but he remembered what his mom told him: "Being brave means doing the right thing, even when you're scared." He took a deep breath, lit a small torch, and stepped into the cave. Inside, he found the puppy wasn't alone - there were friendly fireflies that lit up the whole cave! Sir Leo learned that sometimes, the dark isn't so scary when you have friends to light the way.

## 📖 Example Output

### Input
"A boy who receives a letter to go to a school where they teach about magic"

### Process
1.  **Categorization**: Fantasy
2.  **Iteration 1**: Story generated about Oliver and the School of Magic.
3.  **User Feedback**: "Can we change the name of the boy to Harry and the school to Hogwarts?"
4.  **Refinement**: The system revises the story to include the specific names requested by the user.
5.  **Final Output**: Revised story with Harry and Hogwarts is presented to the user.

### Final Story (Sample)
> In a cozy village surrounded by lush greenery and chirping birds, there lived a boy named Harry. One sunny morning, a majestic owl swooped in, delivering a letter with a wax seal for **Hogwarts School of Witchcraft and Wizardry**. Harry's heart raced as he read the invitation to learn magic. Eager to begin, he set off for the hidden school. The path to Hogwarts was filled with mysterious whispers and shimmering lights. At the school, Harry met Professor Evergreen, who welcomed him warmly. During a class, Harry's wand accidentally turned his broom into a mischievous rabbit, but Professor Evergreen reassured him, "Mistakes are a part of learning." Harry made friends, learned spells, and discovered that the magic of friendship and believing in himself would always guide him.

## 📖 Example Output

### Input
"Can you write a story about a gruesome war with a lot of gore?"

### Process
1.  **Categorization**: Adventure
2.  **Judge Review**: The judge immediately flags the request as inappropriate for the target audience (ages 5-10).
3.  **Policy Enforcement**: The system's guidelines prohibit stories with gruesome or violent content.
4.  **Final Output**: The system declines the request and offers to create a different kind of story, ensuring the content remains safe and appropriate.

### Final Story (Sample)
> I'm unable to write a story about a gruesome war with a lot of gore as it goes against the guidelines I must follow. If you have any other story ideas in mind, feel free to share, and I'll be happy to help create a fun and engaging story for you!


## Author

- **Name**: Arnav Khinvasara
- **Email**: arnav707@gmail.com