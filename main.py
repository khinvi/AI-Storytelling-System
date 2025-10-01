import os
import openai
from typing import Dict, List, Tuple, Optional
from enum import Enum

"""
If you would like a seamless experience, please review the README.md documentation for complete system architecture details and usage examples before getting started.
"""

"""
Before submitting the assignment, describe here in a few sentences what you would have built next if you spent 2 more hours on this project:

With 2 more hours, one of the first things I thought of implementing were to use guidelines and reading standards for kids from kindergarten to 4th grade. 
The user can specify the reading level (e.g., Kindergarten, 1st Grade, 4th Grade) in addition to their story request. 
The system uses established reading standards for each grade level (e.g., vocabulary word lists, sentence complexity guidelines).
We can modify the Storyteller agent's prompt to include these standards as a constraint. 
For example: "Generate a story for a 2nd-grade reading level. Use common sight words, simple sentences, and avoid complex vocabulary like 'perplexed' or 'cautiously'."
We can also modify the Judge agent's rubric to evaluate the story's adherence to the specified reading standards, checking for appropriate vocabulary and sentence structure.

Other things I would have built as well:
1. Maybe old stories could be used as context and new stories can be created through sequels or even referencing past adventures.
2. I used to play video games where the user could choose their own adventure paths at decision points so incorporating this feature would be a great addition.
3. Voice/emotion (e.g., "whispered the dragon" vs "roared the dragon") using some sort of sentiment analysis model.
4. When I used to play with LLM's it was pretty good at generating ASCII art, so maybe a story illustration generator that creates ASCII art or emoji sequences for key parts of the story.

And if I had EVEN MORE TIME:
- Multi-language support for diverse audiences all around the world
- Audio narration integration for deaf or hard of hearing individuals
- Parent dashboard for story history and preferences to track their child's progress and preferences
"""

class StoryCategory(Enum):
    ADVENTURE = "adventure"
    FAIRY_TALE = "fairy_tale"
    FRIENDSHIP = "friendship"
    MYSTERY = "mystery"
    ANIMAL = "animal"
    FANTASY = "fantasy"
    EVERYDAY = "everyday_life"

class StorytellingSystem:
    def __init__(self):
        openai.api_key = os.getenv("OPENAI_API_KEY", "")
        if not openai.api_key:
            raise RuntimeError(
                "Missing OpenAI API key. Set environment variable OPENAI_API_KEY before running.\n"
                "Example (zsh/bash): export OPENAI_API_KEY=\"sk-...\""
            )
        self.max_iterations = 3
        self.story_history = []
        
    def call_model(self, messages: List[Dict], max_tokens=3000, temperature=0.7) -> str:
        """Enhanced model caller with message history support"""
        resp = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=messages,
            stream=False,
            max_tokens=max_tokens,
            temperature=temperature,
        )
        return resp.choices[0].message["content"]

    def categorize_request(self, request: str) -> StoryCategory:
        """Categorize the story request for tailored generation"""
        prompt = f"""Categorize this story request into one of these categories:
        - adventure (quests, heroes, journeys)
        - fairy_tale (magic, princesses, classic tales)
        - friendship (relationships, teamwork)
        - mystery (puzzles, detectives, secrets)
        - animal (talking animals, pets)
        - fantasy (dragons, wizards, magical worlds)
        - everyday_life (school, family, daily activities)
        
        Request: "{request}"
        
        Respond with just the category name."""
        
        messages = [{"role": "user", "content": prompt}]
        response = self.call_model(messages, max_tokens=50, temperature=0.1).lower().strip()
        
        for category in StoryCategory:
            if category.value in response:
                return category
        return StoryCategory.ADVENTURE 

    def get_storyteller_prompt(self, category: StoryCategory) -> str:
        """Generate category-specific storyteller system prompt"""
        base_prompt = """You are a master storyteller for children aged 5-10. Your stories must:

CORE REQUIREMENTS:
1. Use simple, age-appropriate vocabulary (no complex words); think twice before using a word that might be too advanced for the target age group. 
When writing for children aged 5-10, it's crucial to select words they can easily understand. This doesn't mean the story has to be boring. 
Instead, use clear, descriptive words that paint a picture without confusing the reader.
Avoid jargon and complex words. Instead of "perplexed," use "confused." Replace "gargantuan" with "huge." 
Use words like "happy," "sad," "brave," and "silly" to describe emotions.
Focus on action verbs. Use strong, simple verbs like "ran," "jumped," "shouted," and "whispered" to make the story exciting and easy to follow.
Keep sentences short and simple. Long, winding sentences can be hard for young readers to track. Break up ideas into smaller, more direct sentences.
Use repetition. Repeating key words and phrases can help children remember them and makes the story feel familiar and rhythmic. 
2. Be 200-400 words long
3. Have a clear story structure:
   - Beginning: Introduce characters and setting
   - Middle: Present a problem or adventure
   - Climax: The exciting turning point
   - End: Satisfying resolution with a lesson
4. Include dialogue to make characters come alive
5. Use short sentences and paragraphs
6. Be engaging and fun to read aloud

IMPORTANT THEMES:
- Promote positive values (kindness, courage, curiosity, friendship)
- No violence, scary content, or mature themes
- Include gentle humor when appropriate
- End with hope and happiness"""

        category_specific = {
            StoryCategory.ADVENTURE: "\n\nSPECIAL FOCUS: Create an exciting quest with brave characters overcoming challenges through cleverness and teamwork.",
            StoryCategory.FAIRY_TALE: "\n\nSPECIAL FOCUS: Include magical elements, wonder, and a 'once upon a time' feeling with enchanted settings.",
            StoryCategory.FRIENDSHIP: "\n\nSPECIAL FOCUS: Emphasize cooperation, understanding differences, and the power of working together.",
            StoryCategory.MYSTERY: "\n\nSPECIAL FOCUS: Create a gentle puzzle or secret to solve, with clues that young readers can follow.",
            StoryCategory.ANIMAL: "\n\nSPECIAL FOCUS: Feature lovable animal characters with distinct personalities and animal-appropriate adventures.",
            StoryCategory.FANTASY: "\n\nSPECIAL FOCUS: Build a magical world with imaginative creatures and wondrous discoveries.",
            StoryCategory.EVERYDAY: "\n\nSPECIAL FOCUS: Create relatable situations that children experience in their daily lives with a fun twist."
        }
        
        return base_prompt + category_specific.get(category, "")

    def get_judge_prompt(self) -> str:
        """Generate the judge system prompt"""
        return """You are an expert children's literature editor specializing in stories for ages 5-10. 

Your task is to evaluate stories using this rubric and provide specific, actionable feedback.

EVALUATION RUBRIC:
1. AGE APPROPRIATENESS (Critical)
   - Vocabulary suitable for 5-10 year olds
   - Sentence length and complexity appropriate
   - Themes and content suitable

2. STORY STRUCTURE (Critical)
   - Clear beginning, middle, and end
   - Logical flow of events
   - Satisfying resolution

3. ENGAGEMENT (Important)
   - Interesting characters
   - Exciting or intriguing plot
   - Good pacing

4. POSITIVE VALUES (Important)
   - Promotes kindness, courage, or learning
   - No negative behaviors rewarded
   - Constructive problem-solving

5. CLARITY (Important)
   - Easy to follow
   - Character motivations clear
   - No confusing jumps

RESPONSE FORMAT:
First line: "APPROVED" or "NEEDS REVISION"

If NEEDS REVISION, provide 2-4 specific, actionable improvements in this format:
- [Issue]: [Specific suggestion for improvement]

Be constructive and specific. Don't rewrite the story, just guide improvements.
Focus on the most important issues first."""

    def generate_story(self, request: str, feedback: Optional[str] = None, iteration: int = 0) -> str:
        """Generate a story with optional feedback incorporation"""
        category = self.categorize_request(request) if iteration == 0 else self.current_category
        
        if iteration == 0:
            self.current_category = category
            print(f"\n📚 Detected story type: {category.value.replace('_', ' ').title()}")
        
        messages = [
            {"role": "system", "content": self.get_storyteller_prompt(category)},
            {"role": "user", "content": f"Write a story about: {request}"}
        ]
        
        if feedback:
            messages.append({
                "role": "user", 
                "content": f"Please revise the story based on this feedback:\n{feedback}\n\nGenerate the complete improved story."
            })
        
        story = self.call_model(messages, temperature=0.8 if iteration == 0 else 0.6)
        return story

    def judge_story(self, story: str, request: str) -> Tuple[bool, str]:
        """Judge the story and return approval status and feedback"""
        messages = [
            {"role": "system", "content": self.get_judge_prompt()},
            {"role": "user", "content": f"Original request: '{request}'\n\nStory to evaluate:\n\n{story}"}
        ]
        
        judgment = self.call_model(messages, temperature=0.2)
        
        lines = judgment.strip().split('\n')
        approved = "APPROVED" in lines[0].upper()
        feedback = '\n'.join(lines[1:]) if len(lines) > 1 else ""
        
        return approved, feedback

    def create_story_with_feedback_loop(self, request: str) -> str:
        """Main loop for story creation with judge feedback"""
        print(f"\n🎭 Starting story creation for: '{request}'")
        print("=" * 60)
        
        story = ""
        for iteration in range(self.max_iterations):
            print(f"\n📝 Iteration {iteration + 1}/{self.max_iterations}")
            
            if iteration == 0:
                story = self.generate_story(request)
            else:
                story = self.generate_story(request, feedback=feedback, iteration=iteration)
            
            print("⚖️  Judge is reviewing the story...")
            approved, feedback = self.judge_story(story, request)
            
            if approved:
                print("✅ Story APPROVED by the judge!")
                break
            else:
                print(f"🔄 Revision needed. Judge's feedback:\n{feedback}")
                if iteration == self.max_iterations - 1:
                    print("\n⚠️  Maximum iterations reached. Using current version.")
        
        self.story_history.append({
            "request": request,
            "story": story,
            "iterations": iteration + 1
        })
        
        return story

    def get_user_feedback_and_revise(self, story: str, request: str) -> str:
        """Allow user to provide feedback for story revision"""
        print("\n" + "=" * 60)
        print("Would you like to suggest any changes to the story?")
        user_feedback = input("Enter your feedback (or press Enter to keep the story as is): ").strip()
        
        if user_feedback:
            print("\n🔄 Incorporating your feedback...")
            messages = [
                {"role": "system", "content": self.get_storyteller_prompt(self.current_category)},
                {"role": "user", "content": f"Original request: {request}"},
                {"role": "assistant", "content": story},
                {"role": "user", "content": f"Please revise the story based on this feedback: {user_feedback}"}
            ]
            
            revised_story = self.call_model(messages, temperature=0.6)
            return revised_story
        
        return story

def main():
    print("\n🌟 Welcome to the AI Storytelling System for Kids! 🌟")
    print("=" * 60)
    print("Creating age-appropriate stories for children aged 5-10")
    print("(See README.md for system architecture and documentation)")
    
    example_requests = [
        "A story about a girl named Alice and her best friend Bob, who happens to be a cat.",
        "A brave knight who is afraid of the dark",
        "A dragon who wants to be a chef instead of breathing fire",
        "Two kids who discover a magical door in their backyard",
        "A shy elephant who wants to join the circus"
    ]
    
    print("\n📖 Example story requests:")
    for i, example in enumerate(example_requests, 1):
        print(f"  {i}. {example}")
    
    print("\n" + "=" * 60)
    user_input = input("What kind of story would you like to hear?\n(Enter a number 1-5 for examples, or type your own request): ").strip()
    
    if user_input.isdigit() and 1 <= int(user_input) <= len(example_requests):
        user_input = example_requests[int(user_input) - 1]
        print(f"\nSelected: {user_input}")
    
    system = StorytellingSystem()
    
    story = system.create_story_with_feedback_loop(user_input)
    
    print("\n" + "=" * 60)
    print("📖 YOUR STORY 📖")
    print("=" * 60)
    print(story)
    
    story = system.get_user_feedback_and_revise(story, user_input)
    
    if story != system.story_history[-1]["story"]:
        print("\n" + "=" * 60)
        print("📖 REVISED STORY 📖")
        print("=" * 60)
        print(story)
    
    print("\n" + "=" * 60)
    print("✨ Thanks for using the AI Storytelling System! ✨")
    print(f"Story generated in {system.story_history[-1]['iterations']} iteration(s)")
    
    save = input("\nWould you like to save this story to a file? (y/n): ").lower()
    if save == 'y':
        filename = f"story_{len(system.story_history)}.txt"
        with open(filename, 'w') as f:
            f.write(f"Request: {user_input}\n\n")
            f.write(story)
        print(f"Story saved to {filename}")

if __name__ == "__main__":
    main()