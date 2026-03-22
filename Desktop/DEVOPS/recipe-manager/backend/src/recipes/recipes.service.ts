import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Recipe } from './recipe.entity';
import { Repository } from 'typeorm';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe)
    private recipesRepository: Repository<Recipe>,
  ) {}

  async create(
    createRecipeDto: CreateRecipeDto,
    userId: number,
  ): Promise<Recipe> {
    const recipe = this.recipesRepository.create({
      ...createRecipeDto,
      userId,
    });
    return this.recipesRepository.save(recipe);
  }

  async findAll(userId: number): Promise<Recipe[]> {
    return this.recipesRepository.find({
      where: { userId },
    });
  }

  async findOne(id: number, userId: number): Promise<Recipe> {
    const recipe = await this.recipesRepository.findOne({
      where: { id },
    });

    if (!recipe) throw new NotFoundException('Recipe not found');
    if (recipe.userId !== userId) throw new ForbiddenException('Access denied');
    return recipe;
  }

  async update(
    id: number,
    updateRecipeDto: UpdateRecipeDto,
    userId: number,
  ): Promise<Recipe> {
    const recipe = await this.findOne(id, userId);
    Object.assign(recipe, updateRecipeDto);
    return this.recipesRepository.save(recipe);
  }

  async remove(id: number, userId: number): Promise<void> {
    const recipe = await this.findOne(id, userId);
    await this.recipesRepository.remove(recipe);
  }
}
