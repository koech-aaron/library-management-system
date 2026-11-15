
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
} from "@nestjs/common";

import { GenresService } from "./genres.service";

@Controller("genres")
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  // POST /genres - Create a genre
  @Post()
  create(@Body("name") name: string) {
    return this.genresService.create(name);
  }

  // GET /genres - Retrieve all genres
  @Get()
  findAll() {
    return this.genresService.findAll();
  }

  // GET /genres/:id - Retrieve one genre
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.genresService.findOne(id);
  }

  // PATCH /genres/:id - Update a genre
  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body("name") name: string,
  ) {
    return this.genresService.update(id, name);
  }

  // DELETE /genres/:id - Delete a genre
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.genresService.remove(id);
  }
}
