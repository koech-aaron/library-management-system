
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class GenresService {
  constructor(private prisma: PrismaService) {}

  // Create a new genre
  async create(name: string) {
    return this.prisma.genre.create({
      data: { name },
    });
  }

  // Retrieve all genres
  async findAll() {
    return this.prisma.genre.findMany({
      orderBy: { name: "asc" },
    });
  }

  // Retrieve one genre by ID
  async findOne(id: string) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
    });

    if (!genre) {
      throw new NotFoundException(`Genre with ID ${id} not found`);
    }

    return genre;
  }

  // Update a genre
  async update(id: string, name: string) {
    await this.findOne(id);

    return this.prisma.genre.update({
      where: { id },
      data: { name },
    });
  }

  // Delete a genre
  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.genre.delete({
      where: { id },
    });
  }
}
